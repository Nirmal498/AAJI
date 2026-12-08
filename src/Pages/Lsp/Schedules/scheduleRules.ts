/**
 * Business rules of Assessment Scheduling (SOW Module 7).
 * Pure functions, shared by the screens and the mock API so both enforce the
 * same rules. Statuses are placeholders, see doc/LSP-ADMIN-PANEL-FEATURES.md 4.2.1.
 */
import type {
  LspAssessorBooking,
  LspSchedule,
  LspScheduleListItem,
  LspScheduleMode,
  LspScheduleSession,
  LspScheduleStatus,
} from '@project/Types/Features/lsp'

/** Cancelled and completed schedules are frozen. */
export const isFrozen = (status: LspScheduleStatus): boolean =>
  status === 'CANCELLED' || status === 'COMPLETED'

/** Edit and Reschedule are disabled for cancelled and completed schedules. */
export const canEdit = (status: LspScheduleStatus): boolean => !isFrozen(status)
export const canReschedule = (status: LspScheduleStatus): boolean =>
  !isFrozen(status)
export const canCancel = (status: LspScheduleStatus): boolean =>
  !isFrozen(status)
/** Only open schedules can be closed, only closed ones reopened. */
export const canClose = (status: LspScheduleStatus): boolean =>
  status === 'OPEN'
export const canReopen = (status: LspScheduleStatus): boolean =>
  status === 'CLOSED'

/** Seats left. Capacity cannot be exceeded, so never negative. */
export const availableSeats = (capacity: number, enrolled: number): number =>
  Math.max(0, capacity - enrolled)

export const isFull = (capacity: number, enrolled: number): boolean =>
  availableSeats(capacity, enrolled) === 0

export const scheduleMode = (
  sessions: Pick<LspScheduleSession, 'mode'>[]
): LspScheduleMode => {
  const modes = new Set(sessions.map((session) => session.mode))
  if (modes.size > 1) return 'HYBRID'
  return modes.has('ONLINE') ? 'ONLINE' : 'OFFLINE'
}

// ─── Time handling ───────────────────────────────────────────────────────────

const pad = (value: number): string => String(value).padStart(2, '0')

/** Today's local date as `yyyy-mm-dd`. */
export const todayIso = (): string => {
  const now = new Date()
  return `${String(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const toMinutes = (time: string): number => {
  const [hours = '0', minutes = '0'] = time.split(':')
  return Number(hours) * 60 + Number(minutes)
}

export interface TimeSlot {
  date: string
  startTime: string
  endTime: string
}

/** True when two slots fall on the same day and their times overlap. */
export const slotsOverlap = (a: TimeSlot, b: TimeSlot): boolean =>
  a.date === b.date &&
  toMinutes(a.startTime) < toMinutes(b.endTime) &&
  toMinutes(b.startTime) < toMinutes(a.endTime)

export const isEndAfterStart = (startTime: string, endTime: string): boolean =>
  toMinutes(endTime) > toMinutes(startTime)

// ─── Assessor rules ──────────────────────────────────────────────────────────

/** Bookings of schedules that still hold their assessors. */
export const buildBookings = (schedules: LspSchedule[]): LspAssessorBooking[] =>
  schedules
    .filter((schedule) => !isFrozen(schedule.status))
    .flatMap((schedule) =>
      schedule.sessions.flatMap((session) =>
        session.assessorIds.map((assessorId) => ({
          assessorId,
          scheduleId: schedule.id,
          scheduleCode: schedule.scheduleCode,
          sessionId: session.id,
          date: session.date,
          startTime: session.startTime,
          endTime: session.endTime,
        }))
      )
    )

export interface DoubleBooking {
  assessorId: string
  /** Schedule code that already holds the assessor, or null for another row of this form */
  scheduleCode: string | null
}

/**
 * Assessors of `slot` that are already booked at an overlapping time.
 * `ignore` skips bookings that belong to the record being edited.
 */
export const findDoubleBookings = (
  slot: TimeSlot,
  assessorIds: string[],
  bookings: LspAssessorBooking[],
  ignore: (booking: LspAssessorBooking) => boolean = () => false
): DoubleBooking[] =>
  assessorIds.flatMap((assessorId) => {
    const clash = bookings.find(
      (booking) =>
        booking.assessorId === assessorId &&
        !ignore(booking) &&
        slotsOverlap(slot, booking)
    )
    return clash ? [{ assessorId, scheduleCode: clash.scheduleCode }] : []
  })

/**
 * Assessors that appear in two overlapping sessions of the same schedule form.
 * Returns the index of the later session.
 */
export const findInternalDoubleBookings = (
  sessions: (TimeSlot & { assessorIds: string[] })[]
): Map<number, string[]> => {
  const result = new Map<number, string[]>()
  sessions.forEach((session, index) => {
    const clashing = session.assessorIds.filter((assessorId) =>
      sessions
        .slice(0, index)
        .some(
          (earlier) =>
            earlier.assessorIds.includes(assessorId) &&
            slotsOverlap(session, earlier)
        )
    )
    if (clashing.length > 0) result.set(index, clashing)
  })
  return result
}

/**
 * SOW Module 7: an assessor cannot be assigned to candidates from the same
 * company. At schedule time this is a warning: returns the assessors whose
 * company matches an already enrolled company.
 */
export const findConflictOfInterest = (
  assessorIds: string[],
  companyOfAssessor: (assessorId: string) => string | undefined,
  enrolledCompanyIds: string[]
): string[] =>
  assessorIds.filter((assessorId) => {
    const companyId = companyOfAssessor(assessorId)
    return companyId !== undefined && enrolledCompanyIds.includes(companyId)
  })

// ─── Derived list row ────────────────────────────────────────────────────────

const byDate = (a: LspScheduleSession, b: LspScheduleSession): number =>
  a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)

/** Builds the list row the real list endpoint will return. */
export const toListItem = (
  schedule: LspSchedule,
  centerNameOf: (centerId: string) => string
): LspScheduleListItem => {
  const sessions = [...schedule.sessions].sort(byDate)
  const totalCapacity = sessions.reduce((sum, s) => sum + s.capacity, 0)
  const enrolledCount = sessions.reduce((sum, s) => sum + s.enrolledCount, 0)
  const venueNames = [
    ...new Set(
      sessions.flatMap((session) =>
        session.mode === 'OFFLINE' && session.centerId
          ? [centerNameOf(session.centerId)]
          : []
      )
    ),
  ]
  const assessorIds = new Set(sessions.flatMap((s) => s.assessorIds))

  return {
    id: schedule.id,
    scheduleCode: schedule.scheduleCode,
    name: schedule.name,
    scheme: schedule.scheme,
    formTrack: schedule.formTrack,
    sessionCount: sessions.length,
    startDate: sessions[0]?.date ?? '',
    endDate: sessions[sessions.length - 1]?.date ?? '',
    mode: scheduleMode(sessions),
    venueSummary: venueNames.join(', '),
    totalCapacity,
    enrolledCount,
    availableSeats: availableSeats(totalCapacity, enrolledCount),
    assessorCount: assessorIds.size,
    status: schedule.status,
  }
}
