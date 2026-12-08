import { getAgentApprovalsDb } from '@project/Mocks/AajiAdmin/agentApprovalsDb'
import { getAssessmentCentersDb } from '@project/Mocks/AajiAdmin/assessmentCentersDb'
import { getAssessorsDb } from '@project/Mocks/AajiAdmin/assessorsDb'
import { getEligibilityDb } from '@project/Mocks/AajiAdmin/eligibilityDb'
import { PIC_COMPANY_ID } from '@project/Mocks/CompanyPic/constants'
import {
  type EnrollmentRecord,
  getEnrollmentsDb,
  type ScheduleRecord,
  type SessionRecord,
} from '@project/Mocks/CompanyPic/enrollmentsDb'
import type { Scheme } from '@project/Types/Features/admin'
import {
  ACTIVE_ENROLLMENT_STATUSES,
  type AssessmentSchedule,
  type AssessmentSession,
  type EligibleCandidate,
  type EnrollmentDetail,
  type EnrollmentListItem,
  type EnrollmentPlacement,
  type EnrollmentStatus,
  type EnrollmentSummary,
} from '@project/Types/Features/companyPic'

/**
 * Candidate Enrollment rules (SOW Modules 6 to 8):
 * - only agents marked "Eligible for Scheduling" can be enrolled, once;
 * - the agent's scheme must match the schedule's scheme;
 * - closed schedules accept no enrollments, capacity is never exceeded;
 * - an assessor is never assigned to candidates of their own company;
 * - when no seat is usable the agent is waitlisted, and promoted when a seat
 *   is released.
 * Session and assessor are assigned by the system, not chosen by the PIC.
 */

export interface EnrollmentError {
  status: number
  code: string
  message: string
  /** Agents the error is about, for the message */
  names?: string[]
}

const fail = (
  status: number,
  code: string,
  message: string,
  names?: string[]
): { error: EnrollmentError } => ({
  error: { status, code, message, ...(names ? { names } : {}) },
})

/** Today as yyyy-mm-dd in local time. */
const todayIso = (): string => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${String(now.getFullYear())}-${month}-${day}`
}

const isActive = (status: EnrollmentStatus): boolean =>
  ACTIVE_ENROLLMENT_STATUSES.includes(status)

/** Seats held in a session (pending approval and confirmed, not waitlisted). */
const seatsHeld = (sessionId: string): number =>
  getEnrollmentsDb().enrollments.filter(
    (item) =>
      item.sessionId === sessionId &&
      (item.status === 'PENDING_APPROVAL' || item.status === 'CONFIRMED')
  ).length

const assessorCompany = (assessorId: string): string | undefined =>
  getAssessorsDb().find((item) => item.id === assessorId)?.companyId

/** Assessors of a session who may assess this company's candidates. */
const allowedAssessors = (session: SessionRecord): string[] =>
  session.assessorIds.filter((id) => {
    const company = assessorCompany(id)
    return company !== undefined && company !== PIC_COMPANY_ID
  })

const sessionSeatsLeft = (session: SessionRecord, extra = 0): number =>
  Math.max(
    session.capacity - session.reservedByOthers - seatsHeld(session.id) - extra,
    0
  )

const toSession = (session: SessionRecord): AssessmentSession => {
  const seatsTaken = session.reservedByOthers + seatsHeld(session.id)
  const seatsLeft = Math.max(session.capacity - seatsTaken, 0)
  const assessors = getAssessorsDb()
  return {
    id: session.id,
    date: session.date,
    startTime: session.startTime,
    endTime: session.endTime,
    capacity: session.capacity,
    seatsTaken,
    seatsLeft,
    assessors: session.assessorIds.map((id) => ({
      id,
      name: assessors.find((item) => item.id === id)?.name ?? id,
    })),
    usableSeats: allowedAssessors(session).length > 0 ? seatsLeft : 0,
  }
}

const waitlistOf = (scheduleId: string): EnrollmentRecord[] =>
  getEnrollmentsDb()
    .enrollments.filter(
      (item) => item.scheduleId === scheduleId && item.status === 'WAITLISTED'
    )
    .sort((a, b) => (a.waitlistPosition ?? 0) - (b.waitlistPosition ?? 0))

export const toSchedule = (record: ScheduleRecord): AssessmentSchedule => {
  const sessions = record.sessions.map(toSession)
  const center = record.centerId
    ? getAssessmentCentersDb().find((item) => item.id === record.centerId)
    : undefined
  const dates = sessions.map((item) => item.date).sort()
  return {
    id: record.id,
    code: record.code,
    scheme: record.scheme,
    mode: record.mode,
    venue: center
      ? {
          centerId: center.id,
          name: center.name,
          city: center.city,
          address: center.address,
        }
      : null,
    status: record.status,
    registrationClosesAt: record.registrationClosesAt,
    startDate: dates[0] ?? '',
    endDate: dates[dates.length - 1] ?? '',
    sessions,
    capacity: sessions.reduce((sum, item) => sum + item.capacity, 0),
    seatsLeft: sessions.reduce((sum, item) => sum + item.seatsLeft, 0),
    usableSeats: sessions.reduce((sum, item) => sum + item.usableSeats, 0),
    waitlistCount: waitlistOf(record.id).length,
  }
}

/** A closed schedule, or one past its registration deadline, takes no one. */
export const isOpenForEnrollment = (record: ScheduleRecord): boolean =>
  record.status === 'OPEN' && new Date(record.registrationClosesAt) > new Date()

// ─── Eligible candidates ──────────────────────────────────────────────────────

const ownAgentIds = (): Set<string> =>
  new Set(
    getAgentApprovalsDb()
      .list.filter((row) => row.companyId === PIC_COMPANY_ID)
      .map((row) => row.id)
  )

const activeEnrollmentOf = (agentId: string): EnrollmentRecord | undefined =>
  getEnrollmentsDb().enrollments.find(
    (item) => item.agentId === agentId && isActive(item.status)
  )

/**
 * Agents of the PIC's company marked Eligible for Scheduling by the AAJI Admin
 * (SOW Module 6) who do not already hold a seat or a waitlist position.
 */
export const getEligibleCandidates = (): EligibleCandidate[] => {
  const own = ownAgentIds()
  const { list, history } = getEligibilityDb()
  const { details } = getAgentApprovalsDb()
  return list.flatMap((item) => {
    const agent = details[item.id]
    if (
      !own.has(item.id) ||
      item.eligibilityStatus !== 'ELIGIBLE' ||
      !agent?.scheme ||
      activeEnrollmentOf(item.id)
    ) {
      return []
    }
    return [
      {
        id: item.id,
        agentCode: item.agentCode,
        fullName: item.fullName,
        scheme: agent.scheme,
        formTrack: agent.formTrack,
        classification: agent.classification,
        officeCity: agent.officeCity,
        eligibleSince:
          history[item.id]?.find(
            (entry) => entry.action === 'ELIGIBILITY_CONFIRMED'
          )?.date ?? null,
      },
    ]
  })
}

// ─── Placement ────────────────────────────────────────────────────────────────

/** A placement with the assessor id, which is kept server-side. */
export type PlannedPlacement = EnrollmentPlacement & {
  assessorId: string | null
}

/** Drops the internal assessor id before a placement is sent to the client. */
export const toPublicPlacement = ({
  assessorId: _assessorId,
  ...placement
}: PlannedPlacement): EnrollmentPlacement => placement

/**
 * Places agents in a schedule's sessions. Each agent goes to the session with
 * the most free seats that has an allowed assessor (earliest date first on a
 * tie), and to that session's allowed assessor with the fewest candidates.
 * Agents who do not fit are waitlisted. Nothing is saved.
 */
export const planPlacements = (
  record: ScheduleRecord,
  agents: { id: string; fullName: string; agentCode: string }[]
): PlannedPlacement[] => {
  const added = new Map<string, number>()
  const assessorLoad = new Map<string, number>()
  for (const item of getEnrollmentsDb().enrollments) {
    if (item.assessorId && item.sessionId && isActive(item.status)) {
      const key = `${item.sessionId}:${item.assessorId}`
      assessorLoad.set(key, (assessorLoad.get(key) ?? 0) + 1)
    }
  }
  let nextWaitlist =
    Math.max(
      0,
      ...waitlistOf(record.id).map((item) => item.waitlistPosition ?? 0)
    ) + 1
  const names = getAssessorsDb()

  return agents.map((agent) => {
    const candidates = record.sessions
      .filter((session) => allowedAssessors(session).length > 0)
      .map((session) => ({
        session,
        free: sessionSeatsLeft(session, added.get(session.id) ?? 0),
      }))
      .filter((item) => item.free > 0)
      .sort(
        (a, b) =>
          b.free - a.free || a.session.date.localeCompare(b.session.date)
      )
    const best = candidates[0]
    if (!best) {
      const position = nextWaitlist
      nextWaitlist += 1
      return {
        agentId: agent.id,
        fullName: agent.fullName,
        agentCode: agent.agentCode,
        sessionId: null,
        sessionDate: null,
        startTime: null,
        endTime: null,
        assessorName: null,
        assessorId: null,
        waitlistPosition: position,
      }
    }
    const { session } = best
    const assessorId =
      [...allowedAssessors(session)].sort(
        (a, b) =>
          (assessorLoad.get(`${session.id}:${a}`) ?? 0) -
          (assessorLoad.get(`${session.id}:${b}`) ?? 0)
      )[0] ?? ''
    added.set(session.id, (added.get(session.id) ?? 0) + 1)
    const loadKey = `${session.id}:${assessorId}`
    assessorLoad.set(loadKey, (assessorLoad.get(loadKey) ?? 0) + 1)
    return {
      agentId: agent.id,
      fullName: agent.fullName,
      agentCode: agent.agentCode,
      sessionId: session.id,
      sessionDate: session.date,
      startTime: session.startTime,
      endTime: session.endTime,
      assessorName:
        names.find((item) => item.id === assessorId)?.name ?? assessorId,
      assessorId,
      waitlistPosition: null,
    }
  })
}

/**
 * Checks an enrollment request. Returns the schedule and the agents in the
 * order they were selected.
 */
export const validateEnrollment = (
  scheduleId: string,
  agentIds: string[]
):
  | { error: EnrollmentError }
  | {
      record: ScheduleRecord
      agents: {
        id: string
        fullName: string
        agentCode: string
        scheme: Scheme
      }[]
    } => {
  const record = getEnrollmentsDb().schedules.find(
    (item) => item.id === scheduleId
  )
  if (!record) {
    return fail(404, 'scheduleNotFound', 'Schedule not found.')
  }
  if (!isOpenForEnrollment(record)) {
    return fail(409, 'scheduleClosed', 'This schedule is closed.')
  }
  const unique = [...new Set(agentIds)]
  if (unique.length === 0) {
    return fail(400, 'noAgents', 'Select at least one agent.')
  }
  const eligible = new Map(
    getEligibleCandidates().map((item) => [item.id, item])
  )
  const { details } = getAgentApprovalsDb()
  const alreadyEnrolled = unique.filter((id) => activeEnrollmentOf(id))
  if (alreadyEnrolled.length > 0) {
    return fail(
      409,
      'alreadyEnrolled',
      'An agent already has an enrollment.',
      alreadyEnrolled.map((id) => details[id]?.fullName ?? id)
    )
  }
  const notEligible = unique.filter((id) => !eligible.has(id))
  if (notEligible.length > 0) {
    return fail(
      409,
      'notEligible',
      'An agent is not eligible for scheduling.',
      notEligible.map((id) => details[id]?.fullName ?? id)
    )
  }
  const agents = unique.flatMap((id) => {
    const agent = eligible.get(id)
    return agent ? [agent] : []
  })
  const mismatch = agents.filter((agent) => agent.scheme !== record.scheme)
  if (mismatch.length > 0) {
    return fail(
      400,
      'schemeMismatch',
      'The agent scheme does not match the schedule.',
      mismatch.map((agent) => agent.fullName)
    )
  }
  return { record, agents }
}

// ─── Read models ──────────────────────────────────────────────────────────────

const changeable = (record: EnrollmentRecord): boolean => {
  if (!isActive(record.status)) return false
  const session = getEnrollmentsDb()
    .schedules.find((item) => item.id === record.scheduleId)
    ?.sessions.find((item) => item.id === record.sessionId)
  return !session || session.date > todayIso()
}

export const toEnrollmentListItem = (
  record: EnrollmentRecord
): EnrollmentListItem | null => {
  const agent = getAgentApprovalsDb().details[record.agentId]
  const schedule = getEnrollmentsDb().schedules.find(
    (item) => item.id === record.scheduleId
  )
  if (!agent?.scheme || !schedule) return null
  const session = schedule.sessions.find((item) => item.id === record.sessionId)
  const center = schedule.centerId
    ? getAssessmentCentersDb().find((item) => item.id === schedule.centerId)
    : undefined
  return {
    id: record.id,
    agentId: record.agentId,
    agentCode: agent.agentCode,
    fullName: agent.fullName,
    scheme: agent.scheme,
    formTrack: agent.formTrack,
    scheduleId: schedule.id,
    scheduleCode: schedule.code,
    mode: schedule.mode,
    sessionId: session?.id ?? null,
    sessionDate: session?.date ?? null,
    startTime: session?.startTime ?? null,
    endTime: session?.endTime ?? null,
    venueName: center?.name ?? null,
    assessorName: record.assessorId
      ? (getAssessorsDb().find((item) => item.id === record.assessorId)?.name ??
        null)
      : null,
    status: record.status,
    enrolledAt: record.enrolledAt,
    waitlistPosition: record.waitlistPosition,
    changeable: changeable(record),
  }
}

export const toEnrollmentDetail = (
  record: EnrollmentRecord
): EnrollmentDetail | null => {
  const item = toEnrollmentListItem(record)
  const agent = getAgentApprovalsDb().details[record.agentId]
  if (!item || !agent) return null
  const schedule = getEnrollmentsDb().schedules.find(
    (entry) => entry.id === record.scheduleId
  )
  const center = schedule?.centerId
    ? getAssessmentCentersDb().find((entry) => entry.id === schedule.centerId)
    : undefined
  return {
    ...item,
    nik: agent.nik,
    email: agent.email,
    phoneNumber: agent.phoneNumber,
    classification: agent.classification,
    venueAddress: center ? center.address : null,
    cancellationReason: record.cancellationReason,
    history: structuredClone(record.history),
  }
}

/** Own company's enrollments only. */
export const getOwnEnrollments = (): EnrollmentRecord[] => {
  const own = ownAgentIds()
  return getEnrollmentsDb().enrollments.filter((item) => own.has(item.agentId))
}

export const getEnrollmentSummary = (): EnrollmentSummary => {
  const eligible = getEligibleCandidates()
  const records = getOwnEnrollments()
  const count = (status: EnrollmentStatus) =>
    records.filter((item) => item.status === status).length
  return {
    readyToEnrol: eligible.length,
    readyByScheme: {
      JK3: eligible.filter((item) => item.scheme === 'JK3').length,
      JK4: eligible.filter((item) => item.scheme === 'JK4').length,
    },
    statusCounts: {
      PENDING_APPROVAL: count('PENDING_APPROVAL'),
      CONFIRMED: count('CONFIRMED'),
      WAITLISTED: count('WAITLISTED'),
      REJECTED: count('REJECTED'),
      CANCELLED: count('CANCELLED'),
    },
  }
}

// ─── Waitlist ─────────────────────────────────────────────────────────────────

/**
 * After a seat is released, moves the first waitlisted agents of the schedule
 * into free sessions (they then wait for LSP approval) and renumbers the rest.
 * Returns how many were promoted.
 */
export const promoteWaitlist = (
  scheduleId: string,
  performedBy: string,
  now: string
): number => {
  const record = getEnrollmentsDb().schedules.find(
    (item) => item.id === scheduleId
  )
  if (!record) return 0
  let promoted = 0
  for (const waiting of waitlistOf(scheduleId)) {
    const agent = getAgentApprovalsDb().details[waiting.agentId]
    const [placement] = planPlacements(record, [
      {
        id: waiting.agentId,
        fullName: agent?.fullName ?? waiting.agentId,
        agentCode: agent?.agentCode ?? '',
      },
    ])
    if (!placement?.sessionId) break
    waiting.sessionId = placement.sessionId
    waiting.assessorId = placement.assessorId
    waiting.status = 'PENDING_APPROVAL'
    waiting.waitlistPosition = null
    waiting.history.unshift({
      id: `${waiting.id}-h${String(Date.now())}-${String(promoted)}`,
      date: now,
      action: 'PROMOTED',
      performedBy,
      comment: null,
    })
    promoted += 1
  }
  waitlistOf(scheduleId).forEach((item, index) => {
    item.waitlistPosition = index + 1
  })
  return promoted
}
