import { getAgentApprovalsDb } from '@project/Mocks/AajiAdmin/agentApprovalsDb'
import { getAssessmentCentersDb } from '@project/Mocks/AajiAdmin/assessmentCentersDb'
import { getAssessorsDb } from '@project/Mocks/AajiAdmin/assessorsDb'
import { getEligibilityDb } from '@project/Mocks/AajiAdmin/eligibilityDb'
import { PIC_COMPANY_ID } from '@project/Mocks/CompanyPic/constants'
import { getEnrollmentsDb } from '@project/Mocks/LspAdmin/enrollmentsDb'
import {
  addHistory,
  findSchedule,
  findSession,
  isActiveStatus,
  isOpenForEnrollment,
  markCompanyOnSession,
  nextEnrollmentNo,
  pendingInSession,
  planPlacements,
  promoteWaitlist,
  releaseSeat,
  sessionHasConflict,
  sessionSeatsLeft,
  todayIso,
  waitlistOf,
} from '@project/Mocks/LspAdmin/enrollmentSeats'
import { getSchedulesDb } from '@project/Mocks/LspAdmin/schedulesDb'
import type { FormTrack, Scheme } from '@project/Types/Features/admin'
import type {
  AssessmentSchedule,
  AssessmentSession,
  EligibleCandidate,
  EnrollmentDetail,
  EnrollmentListItem,
  EnrollmentPlacement,
  EnrollmentStatus,
  EnrollmentSummary,
} from '@project/Types/Features/companyPic'
import {
  LSP_ENROLLMENT_STATUSES,
  type LspEnrollmentRecord,
  type LspSchedule,
  type LspScheduleMode,
  type LspScheduleSession,
} from '@project/Types/Features/lsp'

/**
 * Candidate Enrollment for the Company PIC (SOW Modules 6 to 8), on the same
 * schedules and enrollment store as the LSP Admin:
 * - only agents of the PIC's company marked "Eligible for Scheduling", one
 *   active enrollment at a time;
 * - the agent's scheme and form track must match the schedule; only OPEN
 *   schedules and upcoming sessions take requests;
 * - capacity is respected and no session with an assessor from the PIC's own
 *   company is used; who does not fit is waitlisted;
 * - every request waits for LSP approval (step 9).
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

const assessorName = (id: string): string =>
  getAssessorsDb().find((item) => item.id === id)?.name ?? id

const venueOf = (session: LspScheduleSession) => {
  if (session.mode !== 'OFFLINE' || !session.centerId) return null
  const center = getAssessmentCentersDb().find(
    (item) => item.id === session.centerId
  )
  return center
    ? { name: center.name, city: center.city, address: center.address }
    : null
}

const scheduleMode = (schedule: LspSchedule): LspScheduleMode => {
  const modes = new Set(schedule.sessions.map((item) => item.mode))
  if (modes.size > 1) return 'HYBRID'
  return modes.has('ONLINE') ? 'ONLINE' : 'OFFLINE'
}

const toSession = (session: LspScheduleSession): AssessmentSession => {
  const seatsLeft = sessionSeatsLeft(session)
  const conflict = sessionHasConflict(session, PIC_COMPANY_ID)
  const upcoming = session.date > todayIso()
  return {
    id: session.id,
    name: session.name,
    date: session.date,
    startTime: session.startTime,
    endTime: session.endTime,
    mode: session.mode,
    venue: venueOf(session),
    capacity: session.capacity,
    enrolledCount: session.enrolledCount,
    pendingCount: pendingInSession(session.id),
    seatsLeft,
    assessors: session.assessorIds.map((id) => ({
      id,
      name: assessorName(id),
    })),
    conflict,
    usableSeats: !conflict && upcoming ? seatsLeft : 0,
  }
}

export const toSchedule = (schedule: LspSchedule): AssessmentSchedule => {
  const sessions = [...schedule.sessions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(toSession)
  const today = todayIso()
  return {
    id: schedule.id,
    code: schedule.scheduleCode,
    name: schedule.name,
    scheme: schedule.scheme,
    formTrack: schedule.formTrack,
    mode: scheduleMode(schedule),
    status: schedule.status,
    openForEnrollment:
      isOpenForEnrollment(schedule) &&
      schedule.sessions.some((item) => item.date > today),
    startDate: sessions[0]?.date ?? '',
    endDate: sessions[sessions.length - 1]?.date ?? '',
    sessions,
    capacity: sessions.reduce((sum, item) => sum + item.capacity, 0),
    seatsLeft: sessions.reduce((sum, item) => sum + item.seatsLeft, 0),
    usableSeats: sessions.reduce((sum, item) => sum + item.usableSeats, 0),
    waitlistCount: waitlistOf(schedule.id).length,
  }
}

/** Schedules the PIC can see: not drafts, not cancelled. */
export const getVisibleSchedules = (filter: {
  scheme?: Scheme | undefined
  formTrack?: FormTrack | undefined
}): AssessmentSchedule[] =>
  getSchedulesDb()
    .schedules.filter(
      (item) =>
        item.status !== 'DRAFT' &&
        item.status !== 'CANCELLED' &&
        (!filter.scheme || item.scheme === filter.scheme) &&
        (!filter.formTrack || item.formTrack === filter.formTrack)
    )
    .map(toSchedule)
    .sort(
      (a, b) =>
        Number(b.openForEnrollment) - Number(a.openForEnrollment) ||
        a.startDate.localeCompare(b.startDate)
    )

// ─── Eligible candidates ──────────────────────────────────────────────────────

/** The PIC's company enrollments in the shared store. */
export const getOwnEnrollments = (): LspEnrollmentRecord[] =>
  getEnrollmentsDb().enrollments.filter(
    (item) => item.companyId === PIC_COMPANY_ID
  )

const activeEnrollmentOf = (
  agentCode: string
): LspEnrollmentRecord | undefined =>
  getOwnEnrollments().find(
    (item) =>
      item.agentCode === agentCode && isActiveStatus(item.enrollmentStatus)
  )

/**
 * Agents of the PIC's company marked Eligible for Scheduling by the AAJI Admin
 * (SOW Module 6) who do not already hold an active enrollment.
 */
export const getEligibleCandidates = (): EligibleCandidate[] => {
  const { list, history } = getEligibilityDb()
  const { details } = getAgentApprovalsDb()
  return list.flatMap((item) => {
    const agent = details[item.id]
    if (
      item.companyId !== PIC_COMPANY_ID ||
      item.eligibilityStatus !== 'ELIGIBLE' ||
      !agent?.scheme ||
      activeEnrollmentOf(item.agentCode)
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

// ─── Validation and placement ─────────────────────────────────────────────────

export const validateEnrollment = (
  scheduleId: string,
  agentIds: string[]
):
  | { error: EnrollmentError }
  | { schedule: LspSchedule; agents: EligibleCandidate[] } => {
  const schedule = findSchedule(scheduleId)
  if (!schedule) return fail(404, 'scheduleNotFound', 'Schedule not found.')
  if (!toSchedule(schedule).openForEnrollment) {
    return fail(409, 'scheduleClosed', 'This schedule is closed.')
  }
  const unique = [...new Set(agentIds)]
  if (unique.length === 0) {
    return fail(400, 'noAgents', 'Select at least one agent.')
  }
  const { details } = getAgentApprovalsDb()
  const nameOf = (id: string) => details[id]?.fullName ?? id
  const alreadyEnrolled = unique.filter((id) => {
    const code = details[id]?.agentCode
    return code !== undefined && activeEnrollmentOf(code) !== undefined
  })
  if (alreadyEnrolled.length > 0) {
    return fail(
      409,
      'alreadyEnrolled',
      'An agent already has an enrollment.',
      alreadyEnrolled.map(nameOf)
    )
  }
  const eligible = new Map(
    getEligibleCandidates().map((item) => [item.id, item])
  )
  const notEligible = unique.filter((id) => !eligible.has(id))
  if (notEligible.length > 0) {
    return fail(
      409,
      'notEligible',
      'An agent is not eligible for scheduling.',
      notEligible.map(nameOf)
    )
  }
  const agents = unique.flatMap((id) => {
    const agent = eligible.get(id)
    return agent ? [agent] : []
  })
  const mismatch = agents.filter(
    (agent) =>
      agent.scheme !== schedule.scheme || agent.formTrack !== schedule.formTrack
  )
  if (mismatch.length > 0) {
    return fail(
      400,
      'schemeMismatch',
      'The agent scheme or form track does not match the schedule.',
      mismatch.map((agent) => agent.fullName)
    )
  }
  return { schedule, agents }
}

/** Where each agent would go. Nothing is saved. */
export const previewPlacements = (
  schedule: LspSchedule,
  agents: EligibleCandidate[]
): EnrollmentPlacement[] => {
  const plan = planPlacements(
    schedule,
    agents.map((agent) => ({ key: agent.id, companyId: PIC_COMPANY_ID }))
  )
  return agents.map((agent, index) => {
    const placement = plan[index]
    const session = placement?.session ?? null
    return {
      agentId: agent.id,
      fullName: agent.fullName,
      agentCode: agent.agentCode,
      sessionId: session?.id ?? null,
      sessionName: session?.name ?? null,
      sessionDate: session?.date ?? null,
      startTime: session?.startTime ?? null,
      endTime: session?.endTime ?? null,
      assessorNames: session?.assessorIds.map(assessorName) ?? [],
      waitlistPosition: placement?.waitlistPosition ?? null,
    }
  })
}

/** Saves the requests in the shared store. They then wait for LSP approval. */
export const createEnrollments = (
  schedule: LspSchedule,
  agents: EligibleCandidate[],
  performedBy: string
): EnrollmentPlacement[] => {
  const placements = previewPlacements(schedule, agents)
  const { details } = getAgentApprovalsDb()
  const db = getEnrollmentsDb()
  const now = new Date().toISOString()
  placements.forEach((placement, index) => {
    const agent = details[placement.agentId]
    const session = findSession(schedule.id, placement.sessionId)
    const waitlisted = !session
    const id = `enr-${String(Date.now())}-${String(index)}`
    db.enrollments.push({
      id,
      enrollmentNo: nextEnrollmentNo(),
      fullName: placement.fullName,
      agentCode: placement.agentCode,
      nik: agent?.nik ?? '',
      companyId: PIC_COMPANY_ID,
      companyName: agent?.companyName ?? '',
      scheme: schedule.scheme,
      formTrack: schedule.formTrack,
      scheduleId: schedule.id,
      sessionId: session?.id ?? null,
      enrolledBy: { name: performedBy, role: 'COMPANY_PIC' },
      enrollmentStatus: waitlisted ? 'WAITLISTED' : 'PENDING_APPROVAL',
      invitationStatus: null,
      invitationSentAt: null,
      enrolledAt: now,
      waitlistPosition: placement.waitlistPosition,
      cancellationReason: null,
    })
    if (session) markCompanyOnSession(session, PIC_COMPANY_ID)
    addHistory(
      id,
      waitlisted ? 'WAITLISTED' : 'CREATED',
      performedBy,
      null,
      waitlisted ? 'WAITLISTED' : 'PENDING_APPROVAL',
      null
    )
  })
  return placements
}

// ─── Changes ──────────────────────────────────────────────────────────────────

const isChangeable = (record: LspEnrollmentRecord): boolean => {
  if (!isActiveStatus(record.enrollmentStatus)) return false
  const session = findSession(record.scheduleId, record.sessionId)
  return !session || session.date > todayIso()
}

export const cancelEnrollment = (
  record: LspEnrollmentRecord,
  reason: string,
  performedBy: string
): { error: EnrollmentError } | { record: LspEnrollmentRecord } => {
  if (!isChangeable(record)) {
    return fail(
      409,
      'enrollmentLocked',
      'This enrollment can no longer be changed.'
    )
  }
  const trimmed = reason.trim()
  if (trimmed === '')
    return fail(400, 'reasonRequired', 'A reason is required.')
  const from = record.enrollmentStatus
  releaseSeat(record)
  record.enrollmentStatus = 'CANCELLED'
  record.cancellationReason = trimmed
  record.waitlistPosition = null
  addHistory(record.id, 'CANCELLED', performedBy, from, 'CANCELLED', trimmed)
  promoteWaitlist(record.scheduleId, performedBy)
  return { record }
}

/**
 * SOW Module 8: moves an enrollment to another open schedule of the same
 * scheme and form track. The old record becomes TRANSFERRED and a new request
 * waits for LSP approval.
 */
export const transferEnrollment = (
  record: LspEnrollmentRecord,
  scheduleId: string,
  performedBy: string
): { error: EnrollmentError } | { record: LspEnrollmentRecord } => {
  if (!isChangeable(record)) {
    return fail(
      409,
      'enrollmentLocked',
      'This enrollment can no longer be changed.'
    )
  }
  if (scheduleId === record.scheduleId) {
    return fail(400, 'sameSchedule', 'Choose another schedule.')
  }
  const target = findSchedule(scheduleId)
  if (!target) return fail(404, 'scheduleNotFound', 'Schedule not found.')
  if (!toSchedule(target).openForEnrollment) {
    return fail(409, 'scheduleClosed', 'This schedule is closed.')
  }
  if (
    target.scheme !== record.scheme ||
    target.formTrack !== record.formTrack
  ) {
    return fail(
      400,
      'schemeMismatch',
      'The agent scheme or form track does not match the schedule.'
    )
  }
  const [placement] = planPlacements(target, [
    { key: record.id, companyId: record.companyId },
  ])
  if (!placement?.session) {
    return fail(409, 'noSeats', 'No seat is free in this schedule.')
  }
  const from = findSchedule(record.scheduleId)
  const previous = record.enrollmentStatus
  releaseSeat(record)
  record.enrollmentStatus = 'TRANSFERRED'
  record.waitlistPosition = null
  addHistory(
    record.id,
    'TRANSFERRED',
    performedBy,
    previous,
    'TRANSFERRED',
    `→ ${target.scheduleCode}`
  )

  const id = `enr-${String(Date.now())}`
  const created: LspEnrollmentRecord = {
    ...record,
    id,
    enrollmentNo: nextEnrollmentNo(),
    scheduleId: target.id,
    sessionId: placement.session.id,
    enrolledBy: { name: performedBy, role: 'COMPANY_PIC' },
    enrollmentStatus: 'PENDING_APPROVAL',
    enrolledAt: new Date().toISOString(),
    waitlistPosition: null,
    cancellationReason: null,
  }
  getEnrollmentsDb().enrollments.push(created)
  markCompanyOnSession(placement.session, record.companyId)
  addHistory(
    id,
    'CREATED',
    performedBy,
    null,
    'PENDING_APPROVAL',
    from ? `${from.scheduleCode} →` : null
  )
  promoteWaitlist(record.scheduleId, performedBy)
  return { record: created }
}

// ─── Read models ──────────────────────────────────────────────────────────────

export const toEnrollmentListItem = (
  record: LspEnrollmentRecord
): EnrollmentListItem => {
  const schedule = findSchedule(record.scheduleId)
  const session = findSession(record.scheduleId, record.sessionId)
  return {
    id: record.id,
    enrollmentNo: record.enrollmentNo,
    agentCode: record.agentCode,
    fullName: record.fullName,
    scheme: record.scheme,
    formTrack: record.formTrack,
    scheduleId: record.scheduleId,
    scheduleCode: schedule?.scheduleCode ?? '',
    scheduleName: schedule?.name ?? '',
    sessionId: session?.id ?? null,
    sessionName: session?.name ?? null,
    sessionDate: session?.date ?? null,
    startTime: session?.startTime ?? null,
    endTime: session?.endTime ?? null,
    mode: session?.mode ?? null,
    venueName: session ? (venueOf(session)?.name ?? null) : null,
    assessorNames: session?.assessorIds.map(assessorName) ?? [],
    status: record.enrollmentStatus,
    enrolledAt: record.enrolledAt,
    enrolledBy: record.enrolledBy,
    waitlistPosition: record.waitlistPosition ?? null,
    changeable: isChangeable(record),
  }
}

export const toEnrollmentDetail = (
  record: LspEnrollmentRecord
): EnrollmentDetail => {
  const session = findSession(record.scheduleId, record.sessionId)
  const venue = session ? venueOf(session) : null
  return {
    ...toEnrollmentListItem(record),
    nik: record.nik,
    venueAddress: venue ? venue.address : null,
    meeting: session?.meeting ?? null,
    cancellationReason: record.cancellationReason ?? null,
    history: structuredClone(getEnrollmentsDb().history[record.id] ?? []),
  }
}

export const getEnrollmentSummary = (): EnrollmentSummary => {
  const eligible = getEligibleCandidates()
  const records = getOwnEnrollments()
  const statusCounts = Object.fromEntries(
    LSP_ENROLLMENT_STATUSES.map((status) => [
      status,
      records.filter((item) => item.enrollmentStatus === status).length,
    ])
  ) as Record<EnrollmentStatus, number>
  return {
    readyToEnrol: eligible.length,
    readyByScheme: {
      JK3: eligible.filter((item) => item.scheme === 'JK3').length,
      JK4: eligible.filter((item) => item.scheme === 'JK4').length,
    },
    statusCounts,
  }
}
