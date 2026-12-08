import { getEnrollmentsDb } from '@project/Mocks/LspAdmin/enrollmentsDb'
import dashboardJson from '@project/Mocks/LspAdmin/lsp.dashboard.summary.response.json'
import detailJson from '@project/Mocks/LspAdmin/lsp.schedules.detail.response.json'
import { getSchedulesDb } from '@project/Mocks/LspAdmin/schedulesDb'
import type { DetailResponse } from '@project/Types/Features/admin'
import type {
  LspDashboardSummary,
  LspSchedule,
} from '@project/Types/Features/lsp'

/** Enrolled count of every session as seeded, to measure what changed since. */
const seededEnrolled = (): Map<string, number> =>
  new Map(
    Object.values(
      (detailJson as unknown as DetailResponse<Record<string, LspSchedule>>)
        .data
    ).flatMap((schedule) =>
      schedule.sessions.map((session) => [session.id, session.enrolledCount])
    )
  )

/**
 * LSP Admin dashboard figures. The base figures are static. Figures that
 * enrollment decisions change (seats, enrolled counts, pending requests) are
 * recalculated from the in-memory enrollment and schedule data, so the
 * dashboard follows Approve and Reject.
 * Replace with the real endpoint response when the API exists.
 */
export const getLspDashboard = (): LspDashboardSummary => {
  const summary = structuredClone(
    (dashboardJson as unknown as DetailResponse<LspDashboardSummary>).data
  )

  // Change in enrolled seats since the seed data, per session and per schedule
  const seeded = seededEnrolled()
  const { schedules } = getSchedulesDb()
  const sessionDelta = new Map<string, number>()
  const scheduleDelta = new Map<string, number>()
  for (const schedule of schedules) {
    for (const session of schedule.sessions) {
      const delta = session.enrolledCount - (seeded.get(session.id) ?? 0)
      sessionDelta.set(session.id, delta)
      scheduleDelta.set(
        schedule.scheduleCode,
        (scheduleDelta.get(schedule.scheduleCode) ?? 0) + delta
      )
    }
  }

  const totalDelta = [...sessionDelta.values()].reduce((sum, n) => sum + n, 0)
  summary.stats.seatsAvailable = Math.max(
    0,
    summary.stats.seatsAvailable - totalDelta
  )
  for (const session of summary.upcomingSessionList) {
    session.enrolledCount += sessionDelta.get(session.id) ?? 0
  }
  for (const item of summary.enrollmentCapacity) {
    item.enrolledCount += scheduleDelta.get(item.scheduleCode) ?? 0
  }

  return {
    ...summary,
    stats: {
      ...summary.stats,
      pendingEnrollmentCount: getEnrollmentsDb().enrollments.filter(
        (item) => item.enrollmentStatus === 'PENDING_APPROVAL'
      ).length,
    },
  }
}
