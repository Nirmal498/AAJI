import { getAssessorsDb } from '@project/Mocks/AajiAdmin/assessorsDb'
import { getEnrollmentsDb } from '@project/Mocks/LspAdmin/enrollmentsDb'
import { getSchedulesDb } from '@project/Mocks/LspAdmin/schedulesDb'
import type {
  LspEnrollmentHistoryAction,
  LspEnrollmentRecord,
  LspEnrollmentStatus,
  LspSchedule,
  LspScheduleSession,
} from '@project/Types/Features/lsp'

/**
 * Seat, conflict-of-interest and waitlist rules shared by the Company PIC
 * (raises enrollment requests, SOW Module 8) and the LSP Admin (approves them,
 * step 9). One store, so both roles always see the same enrollments.
 *
 * - `session.enrolledCount` counts approved (ENROLLED) candidates, as before.
 * - PENDING_APPROVAL requests reserve a seat for placement, so requests are not
 *   over-subscribed; the LSP approval still checks `enrolledCount`.
 * - An assessor never assesses candidates of their own company (Module 7): a
 *   session with an assessor from the candidate's company is not usable.
 */

/** Statuses that hold a place (a seat request, a seat, or a waitlist position). */
export const ACTIVE_STATUSES: LspEnrollmentStatus[] = [
  'PENDING_APPROVAL',
  'ENROLLED',
  'WAITLISTED',
]

export const isActiveStatus = (status: LspEnrollmentStatus): boolean =>
  ACTIVE_STATUSES.includes(status)

/** Today as yyyy-mm-dd in local time. */
export const todayIso = (): string => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${String(now.getFullYear())}-${month}-${day}`
}

export const assessorCompany = (assessorId: string): string | undefined =>
  getAssessorsDb().find((item) => item.id === assessorId)?.companyId

/** The session has an assessor from this company. */
export const sessionHasConflict = (
  session: LspScheduleSession,
  companyId: string
): boolean =>
  session.assessorIds.some((id) => assessorCompany(id) === companyId)

/** Seat requests waiting for LSP approval in a session. */
export const pendingInSession = (sessionId: string): number =>
  getEnrollmentsDb().enrollments.filter(
    (item) =>
      item.sessionId === sessionId &&
      item.enrollmentStatus === 'PENDING_APPROVAL'
  ).length

/** Free seats: capacity minus approved candidates minus pending requests. */
export const sessionSeatsLeft = (session: LspScheduleSession): number =>
  Math.max(
    session.capacity - session.enrolledCount - pendingInSession(session.id),
    0
  )

/** Only OPEN schedules take enrollments. */
export const isOpenForEnrollment = (schedule: LspSchedule): boolean =>
  schedule.status === 'OPEN'

export const waitlistOf = (scheduleId: string): LspEnrollmentRecord[] =>
  getEnrollmentsDb()
    .enrollments.filter(
      (item) =>
        item.scheduleId === scheduleId && item.enrollmentStatus === 'WAITLISTED'
    )
    .sort((a, b) => (a.waitlistPosition ?? 0) - (b.waitlistPosition ?? 0))

export interface PlacementInput {
  key: string
  companyId: string
}

export interface Placement {
  key: string
  /** `null` = waitlisted */
  session: LspScheduleSession | null
  waitlistPosition: number | null
}

/**
 * Places candidates in a schedule's sessions without saving anything. Each one
 * goes to the upcoming, conflict-free session with the most free seats
 * (earliest date first on a tie). Candidates who do not fit are waitlisted in
 * order after the existing waitlist.
 */
export const planPlacements = (
  schedule: LspSchedule,
  inputs: PlacementInput[]
): Placement[] => {
  const today = todayIso()
  const added = new Map<string, number>()
  let nextPosition =
    Math.max(
      0,
      ...waitlistOf(schedule.id).map((item) => item.waitlistPosition ?? 0)
    ) + 1

  return inputs.map(({ key, companyId }) => {
    const best = schedule.sessions
      .filter(
        (session) =>
          session.date > today && !sessionHasConflict(session, companyId)
      )
      .map((session) => ({
        session,
        free: sessionSeatsLeft(session) - (added.get(session.id) ?? 0),
      }))
      .filter((item) => item.free > 0)
      .sort(
        (a, b) =>
          b.free - a.free || a.session.date.localeCompare(b.session.date)
      )[0]
    if (!best) {
      const position = nextPosition
      nextPosition += 1
      return { key, session: null, waitlistPosition: position }
    }
    added.set(best.session.id, (added.get(best.session.id) ?? 0) + 1)
    return { key, session: best.session, waitlistPosition: null }
  })
}

/** Remembers the candidate's company on the session for the LSP conflict check. */
export const markCompanyOnSession = (
  session: LspScheduleSession,
  companyId: string
): void => {
  if (!session.enrolledCompanyIds.includes(companyId)) {
    session.enrolledCompanyIds.push(companyId)
  }
}

export const findSchedule = (id: string): LspSchedule | undefined =>
  getSchedulesDb().schedules.find((item) => item.id === id)

export const findSession = (
  scheduleId: string,
  sessionId: string | null
): LspScheduleSession | undefined =>
  sessionId
    ? findSchedule(scheduleId)?.sessions.find((item) => item.id === sessionId)
    : undefined

/** Newest first, like the LSP history. */
export const addHistory = (
  enrollmentId: string,
  action: LspEnrollmentHistoryAction,
  performedBy: string,
  fromStatus: LspEnrollmentStatus | null,
  toStatus: LspEnrollmentStatus,
  comment: string | null
): void => {
  const { history } = getEnrollmentsDb()
  history[enrollmentId] = [
    {
      id: `${enrollmentId}-h${String(Date.now())}-${action}-${String(Math.random()).slice(2, 6)}`,
      date: new Date().toISOString(),
      action,
      performedBy,
      fromStatus,
      toStatus,
      comment,
    },
    ...(history[enrollmentId] ?? []),
  ]
}

/** Next number in the same series, e.g. ENR-2027-0034. */
export const nextEnrollmentNo = (): string => {
  const numbers = getEnrollmentsDb().enrollments.flatMap((item) => {
    const match = /^(ENR-\d{4}-)(\d+)$/.exec(item.enrollmentNo)
    return match ? [{ prefix: match[1] ?? '', seq: Number(match[2]) }] : []
  })
  const latest = numbers.reduce<{ prefix: string; seq: number } | null>(
    (best, item) => (best === null || item.seq > best.seq ? item : best),
    null
  )
  const prefix = latest?.prefix ?? 'ENR-2027-'
  return `${prefix}${String((latest?.seq ?? 0) + 1).padStart(4, '0')}`
}

/** Releases an approved seat (cancel or transfer of an ENROLLED candidate). */
export const releaseSeat = (record: LspEnrollmentRecord): void => {
  if (record.enrollmentStatus !== 'ENROLLED') return
  const session = findSession(record.scheduleId, record.sessionId)
  if (session) session.enrolledCount = Math.max(0, session.enrolledCount - 1)
}

/**
 * After a seat is released (cancel, transfer or LSP rejection), moves waiting
 * candidates of the schedule into free sessions; they then wait for LSP
 * approval. The rest are renumbered. Returns how many were promoted.
 */
export const promoteWaitlist = (
  scheduleId: string,
  performedBy: string
): number => {
  const schedule = findSchedule(scheduleId)
  if (!schedule || !isOpenForEnrollment(schedule)) {
    renumberWaitlist(scheduleId)
    return 0
  }
  let promoted = 0
  for (const waiting of waitlistOf(scheduleId)) {
    const [placement] = planPlacements(schedule, [
      { key: waiting.id, companyId: waiting.companyId },
    ])
    if (!placement?.session) continue
    waiting.sessionId = placement.session.id
    waiting.enrollmentStatus = 'PENDING_APPROVAL'
    waiting.waitlistPosition = null
    markCompanyOnSession(placement.session, waiting.companyId)
    addHistory(
      waiting.id,
      'PROMOTED',
      performedBy,
      'WAITLISTED',
      'PENDING_APPROVAL',
      null
    )
    promoted += 1
  }
  renumberWaitlist(scheduleId)
  return promoted
}

const renumberWaitlist = (scheduleId: string): void => {
  waitlistOf(scheduleId).forEach((item, index) => {
    item.waitlistPosition = index + 1
  })
}
