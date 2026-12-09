import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { getAssessmentCentersDb } from '@project/Mocks/AajiAdmin/assessmentCentersDb'
import { getCertificationSchemesDb } from '@project/Mocks/AajiAdmin/certificationSchemesDb'
import { getCompetencyLevelsDb } from '@project/Mocks/AajiAdmin/competencyLevelsDb'
import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import { getAplVerificationsDb } from '@project/Mocks/LspAdmin/aplVerificationsDb'
import { getCandidatesDb } from '@project/Mocks/LspAdmin/candidatesDb'
import { getCertificatesDb } from '@project/Mocks/LspAdmin/certificatesDb'
import { getLspDashboard } from '@project/Mocks/LspAdmin/dashboardDb'
import { getEnrollmentsDb } from '@project/Mocks/LspAdmin/enrollmentsDb'
import { getNotificationsDb } from '@project/Mocks/LspAdmin/notificationsDb'
import {
  getLspReportCatalogItems,
  getLspReportRows,
} from '@project/Mocks/LspAdmin/reportsDb'
import {
  getSchedulesDb,
  nextScheduleCode,
} from '@project/Mocks/LspAdmin/schedulesDb'
import { syncZoomMeeting } from '@project/Mocks/LspAdmin/zoomMeetings'
import {
  canDecideApl,
  isChecklistComplete,
  missingDecisionFields,
  STATUS_AFTER_DECISION,
  waitingDaysSince,
} from '@project/Pages/Lsp/AplVerifications/aplRules'
import { canDeliverCertificate } from '@project/Pages/Lsp/Certificates/certificateRules'
import {
  canDecideEnrollment,
  canResendInvitation,
} from '@project/Pages/Lsp/Enrollments/enrollmentRules'
import { getLspReportDefinition } from '@project/Pages/Lsp/Reports/reportConfig'
import {
  buildBookings,
  canCancel,
  canClose,
  canEdit,
  canReopen,
  canReschedule,
  findDoubleBookings,
  findInternalDoubleBookings,
  isEndAfterStart,
  toListItem,
} from '@project/Pages/Lsp/Schedules/scheduleRules'
import { selectUserDisplayName } from '@project/Store/Feature'
import type { RootState } from '@project/Store/store'
import type {
  ListResponse,
  ReportRow,
  Scheme,
} from '@project/Types/Features/admin'
import type {
  ApproveLspEnrollmentArgs,
  CancelLspScheduleArgs,
  DecideLspAplVerificationArgs,
  LspAplDecision,
  LspAplHistoryAction,
  LspAplHistoryItem,
  LspAplVerificationDetail,
  LspAplVerificationListItem,
  LspAplVerificationsQueryArgs,
  LspAssessorBooking,
  LspCalendarEvent,
  LspCalendarQueryArgs,
  LspCandidateListItem,
  LspCandidatesQueryArgs,
  LspCandidateTimeline,
  LspCertificateEmailLogItem,
  LspCertificateHistoryItem,
  LspCertificateListItem,
  LspCertificatesQueryArgs,
  LspDashboardSummary,
  LspEnrollmentHistoryAction,
  LspEnrollmentHistoryItem,
  LspEnrollmentListItem,
  LspEnrollmentRecord,
  LspEnrollmentsQueryArgs,
  LspEnrollmentStatus,
  LspNotification,
  LspReportCatalogItem,
  LspReportQueryArgs,
  LspSchedule,
  LspScheduleHistoryAction,
  LspScheduleHistoryItem,
  LspScheduleListItem,
  LspSchedulesQueryArgs,
  LspScheduleStatus,
  LspScheduleValues,
  RejectLspEnrollmentArgs,
  RescheduleLspSessionArgs,
  SaveLspScheduleArgs,
  SetLspScheduleOpenStateArgs,
} from '@project/Types/Features/lsp'

// ─── Tags ─────────────────────────────────────────────────────────────────────

export type LspApiTagType =
  | 'LspDashboard'
  | 'LspSchedule'
  | 'LspScheduleHistory'
  | 'LspScheduleCalendar'
  | 'LspAssessorBookings'
  | 'LspEnrollment'
  | 'LspEnrollmentHistory'
  | 'LspAplVerification'
  | 'LspAplVerificationHistory'
  | 'LspCandidate'
  | 'LspReport'
  | 'LspNotification'
  | 'LspCertificate'
  | 'LspCertificateHistory'
  | 'LspCertificateEmailLog'

const baseQuery = fetchBaseQuery({ baseUrl: '' })

const performerName = (state: unknown): string =>
  selectUserDisplayName(state as RootState) || 'LSP Admin'

const centerNameOf = (centerId: string): string =>
  getAssessmentCentersDb().find((center) => center.id === centerId)?.name ??
  centerId

/** Scheme code (JK3 / JK4) of a certification scheme, via its competency level. */
const schemeCodeOf = (schemeId: string): Scheme | null => {
  const scheme = getCertificationSchemesDb().find(
    (item) => item.id === schemeId
  )
  const level = getCompetencyLevelsDb().find(
    (item) => item.id === scheme?.competencyLevelId
  )
  return level?.name === 'JK3' || level?.name === 'JK4' ? level.name : null
}

const addHistory = (
  scheduleId: string,
  action: LspScheduleHistoryAction,
  by: string,
  from: LspScheduleStatus | null,
  to: LspScheduleStatus,
  comment: string | null
): void => {
  const { history } = getSchedulesDb()
  const now = new Date().toISOString()
  history[scheduleId] = [
    {
      id: `${scheduleId}-h${String(Date.now())}-${action}`,
      date: now,
      action,
      performedBy: by,
      fromStatus: from,
      toStatus: to,
      comment,
    } satisfies LspScheduleHistoryItem,
    ...(history[scheduleId] ?? []),
  ]
}

const sameSet = (a: string[], b: string[]): boolean =>
  a.length === b.length && a.every((value) => b.includes(value))

/**
 * Checks a schedule form. Returns the error the API would send, or null.
 * `existing` is the stored schedule when editing.
 */
const validateScheduleValues = (
  values: LspScheduleValues,
  existing: LspSchedule | undefined
) => {
  if (
    !values.name.trim() ||
    !schemeCodeOf(values.schemeId) ||
    values.assessmentTypes.length === 0 ||
    values.sessions.length === 0
  ) {
    return mockError(
      400,
      'scheduleRequiredMissing',
      'Required fields are missing.'
    )
  }
  const bookings = buildBookings(getSchedulesDb().schedules)
  for (const session of values.sessions) {
    const stored = existing?.sessions.find((item) => item.id === session.id)
    if (
      !session.name.trim() ||
      !session.date ||
      !isEndAfterStart(session.startTime, session.endTime) ||
      session.capacity < 1 ||
      session.assessorIds.length === 0 ||
      (session.mode === 'OFFLINE' && !session.centerId)
    ) {
      return mockError(
        400,
        'scheduleRequiredMissing',
        'Required fields are missing.'
      )
    }
    if (stored && session.capacity < stored.enrolledCount) {
      return mockError(
        409,
        'capacityBelowEnrolled',
        'Capacity cannot be below the enrolled count.'
      )
    }
    // Date, time and venue of a session with candidates change through Reschedule
    if (
      stored &&
      stored.enrolledCount > 0 &&
      (stored.date !== session.date ||
        stored.startTime !== session.startTime ||
        stored.endTime !== session.endTime ||
        stored.mode !== session.mode ||
        stored.centerId !== session.centerId)
    ) {
      return mockError(
        409,
        'rescheduleRequired',
        'Use Reschedule to change the date, time or venue of a session with enrolled candidates.'
      )
    }
    const clash = findDoubleBookings(
      session,
      session.assessorIds,
      bookings,
      (booking) => booking.scheduleId === existing?.id
    )
    if (clash.length > 0) {
      return mockError(
        409,
        'assessorDoubleBooked',
        'An assessor is already booked at that date and time.'
      )
    }
  }
  if (findInternalDoubleBookings(values.sessions).size > 0) {
    return mockError(
      409,
      'assessorDoubleBooked',
      'An assessor is already booked at that date and time.'
    )
  }
  for (const stored of existing?.sessions ?? []) {
    if (
      stored.enrolledCount > 0 &&
      !values.sessions.some((session) => session.id === stored.id)
    ) {
      return mockError(
        409,
        'sessionHasEnrollments',
        'A session with enrolled candidates cannot be removed.'
      )
    }
  }
  return null
}

// ─── Enrollment helpers ───────────────────────────────────────────────────────

/** Joins the schedule and session of an enrollment, as the real list endpoint will. */
const toEnrollmentListItem = (
  record: LspEnrollmentRecord
): LspEnrollmentListItem => {
  const schedule = getSchedulesDb().schedules.find(
    (item) => item.id === record.scheduleId
  )
  const session = schedule?.sessions.find(
    (item) => item.id === record.sessionId
  )
  return {
    ...record,
    scheduleCode: schedule?.scheduleCode ?? '',
    scheduleName: schedule?.name ?? '',
    sessionName: session?.name ?? '',
    sessionDate: session?.date ?? '',
  }
}

const addEnrollmentHistory = (
  enrollmentId: string,
  action: LspEnrollmentHistoryAction,
  by: string,
  from: LspEnrollmentStatus | null,
  to: LspEnrollmentStatus,
  comment: string | null
): void => {
  const { history } = getEnrollmentsDb()
  history[enrollmentId] = [
    {
      id: `${enrollmentId}-h${String(Date.now())}-${action}`,
      date: new Date().toISOString(),
      action,
      performedBy: by,
      fromStatus: from,
      toStatus: to,
      comment,
    } satisfies LspEnrollmentHistoryItem,
    ...(history[enrollmentId] ?? []),
  ]
}

/** Keeps the seat count of a session in step. */
const adjustSessionSeats = (
  scheduleId: string,
  sessionId: string,
  delta: number
): void => {
  const schedule = getSchedulesDb().schedules.find(
    (item) => item.id === scheduleId
  )
  const session = schedule?.sessions.find((item) => item.id === sessionId)
  if (!session) return
  session.enrolledCount = Math.max(0, session.enrolledCount + delta)
}

const enrollmentInvalidations = (
  ids: string[]
): { type: LspApiTagType; id: string }[] => [
  { type: 'LspEnrollment', id: 'LIST' },
  ...ids.flatMap((id) => [
    { type: 'LspEnrollment' as const, id },
    { type: 'LspEnrollmentHistory' as const, id },
  ]),
  { type: 'LspSchedule', id: 'LIST' },
  { type: 'LspScheduleCalendar', id: 'LIST' },
  { type: 'LspDashboard', id: 'SUMMARY' },
]

// ─── APL Verification helpers ─────────────────────────────────────────────────

const APL_HISTORY_ACTION: Record<LspAplDecision, LspAplHistoryAction> = {
  APPROVE: 'VERIFIED',
  RETURN: 'RETURNED',
  REJECT: 'REJECTED',
  CLARIFY: 'CLARIFICATION_REQUESTED',
}

/** Adds the waiting time, which depends on today's date. */
const toAplListItem = (
  row: ReturnType<typeof getAplVerificationsDb>['list'][number]
): LspAplVerificationListItem => ({
  ...row,
  waitingDays: canDecideApl(row.verificationStatus)
    ? waitingDaysSince(row.submittedAt, Date.now())
    : null,
})

const lspApi = createApi({
  reducerPath: 'lspApi',
  baseQuery,
  tagTypes: [
    'LspDashboard',
    'LspSchedule',
    'LspScheduleHistory',
    'LspScheduleCalendar',
    'LspAssessorBookings',
    'LspEnrollment',
    'LspEnrollmentHistory',
    'LspAplVerification',
    'LspAplVerificationHistory',
    'LspCandidate',
    'LspReport',
    'LspNotification',
    'LspCertificate',
    'LspCertificateHistory',
    'LspCertificateEmailLog',
  ] satisfies LspApiTagType[],
  keepUnusedDataFor: 60,

  endpoints: (builder) => ({
    // ── Dashboard (Module 17) ───────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
    getLspDashboard: builder.query<LspDashboardSummary, void>({
      queryFn: async () => {
        await mockDelay()
        return { data: getLspDashboard() }
      },
      providesTags: [{ type: 'LspDashboard', id: 'SUMMARY' }],
    }),

    // ── Assessment Schedules (Module 7) ─────────────────────────────────────

    getSchedules: builder.query<
      ListResponse<LspScheduleListItem>,
      LspSchedulesQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const rows = getSchedulesDb().schedules.map((schedule) => ({
          schedule,
          item: toListItem(schedule, centerNameOf),
        }))

        const result = runListQuery(rows, args, {
          searchFields: ({ item }) => [
            item.scheduleCode,
            item.name,
            item.venueSummary,
          ],
          sorters: {
            scheduleCode: ({ item }) => item.scheduleCode,
            name: ({ item }) => item.name,
            scheme: ({ item }) => item.scheme,
            formTrack: ({ item }) => item.formTrack,
            sessionCount: ({ item }) => item.sessionCount,
            startDate: ({ item }) => item.startDate,
            endDate: ({ item }) => item.endDate,
            mode: ({ item }) => item.mode,
            venueSummary: ({ item }) => item.venueSummary,
            totalCapacity: ({ item }) => item.totalCapacity,
            enrolledCount: ({ item }) => item.enrolledCount,
            availableSeats: ({ item }) => item.availableSeats,
            assessorCount: ({ item }) => item.assessorCount,
            status: ({ item }) => item.status,
          },
          predicate: ({ schedule, item }) =>
            (!args.status || item.status === args.status) &&
            (!args.scheme || item.scheme === args.scheme) &&
            (!args.formTrack || item.formTrack === args.formTrack) &&
            (!args.mode || item.mode === args.mode) &&
            (!args.centerId ||
              schedule.sessions.some(
                (session) => session.centerId === args.centerId
              )) &&
            (!args.assessorId ||
              schedule.sessions.some((session) =>
                session.assessorIds.includes(args.assessorId ?? '')
              )) &&
            (!args.dateFrom || item.endDate >= args.dateFrom) &&
            (!args.dateTo || item.startDate <= args.dateTo) &&
            (args.hasAvailableSeats === undefined ||
              item.availableSeats > 0 === args.hasAvailableSeats),
        })
        return {
          data: structuredClone({
            ...result,
            data: result.data.map(({ item }) => item),
          }),
        }
      },
      providesTags: (result) => [
        { type: 'LspSchedule', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'LspSchedule' as const,
          id,
        })),
      ],
    }),

    getSchedule: builder.query<LspSchedule, string>({
      queryFn: async (id) => {
        await mockDelay()
        const schedule = getSchedulesDb().schedules.find(
          (item) => item.id === id
        )
        return schedule
          ? { data: structuredClone(schedule) }
          : mockError(404, 'scheduleNotFound', 'Schedule not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'LspSchedule', id }],
    }),

    getScheduleHistory: builder.query<LspScheduleHistoryItem[], string>({
      queryFn: async (id) => {
        await mockDelay()
        const { history, schedules } = getSchedulesDb()
        return schedules.some((item) => item.id === id)
          ? { data: structuredClone(history[id] ?? []) }
          : mockError(404, 'scheduleNotFound', 'Schedule not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'LspScheduleHistory', id },
      ],
    }),

    getScheduleCalendar: builder.query<
      LspCalendarEvent[],
      LspCalendarQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const events = getSchedulesDb().schedules.flatMap((schedule) =>
          schedule.sessions
            .filter(
              (session) =>
                session.date >= args.dateFrom &&
                session.date <= args.dateTo &&
                (!args.scheme || schedule.scheme === args.scheme) &&
                (!args.mode || session.mode === args.mode) &&
                (!args.centerId || session.centerId === args.centerId) &&
                (!args.assessorId ||
                  session.assessorIds.includes(args.assessorId))
            )
            .map((session): LspCalendarEvent => ({
              sessionId: session.id,
              scheduleId: schedule.id,
              scheduleCode: schedule.scheduleCode,
              scheduleName: schedule.name,
              sessionName: session.name,
              scheme: schedule.scheme,
              scheduleStatus: schedule.status,
              date: session.date,
              startTime: session.startTime,
              endTime: session.endTime,
              mode: session.mode,
              centerId: session.centerId,
              enrolledCount: session.enrolledCount,
              capacity: session.capacity,
              assessorIds: [...session.assessorIds],
            }))
        )
        events.sort(
          (a, b) =>
            a.date.localeCompare(b.date) ||
            a.startTime.localeCompare(b.startTime)
        )
        return { data: events }
      },
      providesTags: [{ type: 'LspScheduleCalendar', id: 'LIST' }],
    }),

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    getAssessorBookings: builder.query<LspAssessorBooking[], void>({
      queryFn: async () => {
        await mockDelay()
        return {
          data: structuredClone(buildBookings(getSchedulesDb().schedules)),
        }
      },
      providesTags: [{ type: 'LspAssessorBookings', id: 'LIST' }],
    }),

    saveSchedule: builder.mutation<LspSchedule, SaveLspScheduleArgs>({
      queryFn: async ({ id, values, publish }, api) => {
        await mockDelay()
        const db = getSchedulesDb()
        const existing = id
          ? db.schedules.find((item) => item.id === id)
          : undefined
        if (id && !existing) {
          return mockError(404, 'scheduleNotFound', 'Schedule not found.')
        }
        if (existing && !canEdit(existing.status)) {
          return mockError(
            409,
            'scheduleFrozen',
            'A cancelled or completed schedule cannot be changed.'
          )
        }
        const invalid = validateScheduleValues(values, existing)
        if (invalid) return invalid

        const by = performerName(api.getState())
        const now = new Date().toISOString()
        const scheme = schemeCodeOf(values.schemeId) ?? 'JK3'
        let sequence = db.schedules.length * 100 + Date.now()
        const willBePublished = existing
          ? existing.status !== 'DRAFT' || publish
          : publish

        const sessions = values.sessions.map((session) => {
          const stored = existing?.sessions.find(
            (item) => item.id === session.id
          )
          sequence += 1
          return {
            id: stored?.id ?? `ses-new-${String(sequence)}`,
            name: session.name.trim(),
            date: session.date,
            startTime: session.startTime,
            endTime: session.endTime,
            mode: session.mode,
            centerId: session.mode === 'OFFLINE' ? session.centerId : null,
            // Zoom meeting: created on publish, kept on edit (time changes
            // update the same meeting), removed when the session goes offline
            meeting: syncZoomMeeting(
              { mode: session.mode, meeting: stored?.meeting ?? null },
              willBePublished
            ),
            capacity: session.capacity,
            enrolledCount: stored?.enrolledCount ?? 0,
            enrolledCompanyIds: stored?.enrolledCompanyIds ?? [],
            assessorIds: [...session.assessorIds],
          }
        })
        const fields = {
          name: values.name.trim(),
          schemeId: values.schemeId,
          scheme,
          formTrack: values.formTrack,
          assessmentTypes: [...values.assessmentTypes],
          instructions: values.instructions,
          sessions,
          updatedAt: now,
        }

        if (!existing) {
          const created: LspSchedule = {
            id: `sch-new-${String(Date.now())}`,
            scheduleCode: nextScheduleCode(
              db.schedules.map((item) => item.scheduleCode)
            ),
            ...fields,
            status: publish ? 'OPEN' : 'DRAFT',
            createdAt: now,
          }
          db.schedules.push(created)
          addHistory(created.id, 'CREATED', by, null, 'DRAFT', null)
          if (publish) {
            addHistory(created.id, 'PUBLISHED', by, 'DRAFT', 'OPEN', null)
          }
          return { data: structuredClone(created) }
        }

        const previousAssessors = existing.sessions.flatMap(
          (session) => session.assessorIds
        )
        const nextAssessors = sessions.flatMap((session) => session.assessorIds)
        const from = existing.status
        Object.assign(existing, fields)
        if (publish && from === 'DRAFT') existing.status = 'OPEN'

        addHistory(existing.id, 'UPDATED', by, from, from, null)
        if (!sameSet(previousAssessors, nextAssessors)) {
          addHistory(existing.id, 'ASSESSORS_CHANGED', by, from, from, null)
        }
        if (existing.status !== from) {
          addHistory(existing.id, 'PUBLISHED', by, from, existing.status, null)
        }
        return { data: structuredClone(existing) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'LspSchedule', id: id ?? 'LIST' },
        { type: 'LspSchedule', id: 'LIST' },
        { type: 'LspScheduleHistory', id: id ?? 'LIST' },
        { type: 'LspScheduleCalendar', id: 'LIST' },
        { type: 'LspAssessorBookings', id: 'LIST' },
      ],
    }),

    rescheduleSession: builder.mutation<LspSchedule, RescheduleLspSessionArgs>({
      queryFn: async (args, api) => {
        await mockDelay()
        const db = getSchedulesDb()
        const schedule = db.schedules.find(
          (item) => item.id === args.scheduleId
        )
        if (!schedule) {
          return mockError(404, 'scheduleNotFound', 'Schedule not found.')
        }
        if (!canReschedule(schedule.status)) {
          return mockError(
            409,
            'scheduleFrozen',
            'A cancelled or completed schedule cannot be changed.'
          )
        }
        const session = schedule.sessions.find(
          (item) => item.id === args.sessionId
        )
        if (!session) {
          return mockError(404, 'sessionNotFound', 'Session not found.')
        }
        const reason = args.reason.trim()
        if (!reason) {
          return mockError(400, 'reasonRequired', 'A reason is required.')
        }
        if (
          !args.newDate ||
          !isEndAfterStart(args.newStartTime, args.newEndTime) ||
          (args.newMode === 'OFFLINE' && !args.newCenterId)
        ) {
          return mockError(
            400,
            'scheduleRequiredMissing',
            'Required fields are missing.'
          )
        }
        // Block the save when an assessor is double-booked at the new time
        const clash = findDoubleBookings(
          {
            date: args.newDate,
            startTime: args.newStartTime,
            endTime: args.newEndTime,
          },
          session.assessorIds,
          buildBookings(db.schedules),
          (booking) =>
            booking.scheduleId === schedule.id &&
            booking.sessionId === session.id
        )
        if (clash.length > 0) {
          return mockError(
            409,
            'assessorDoubleBooked',
            'An assessor is already booked at that date and time.'
          )
        }

        session.date = args.newDate
        session.startTime = args.newStartTime
        session.endTime = args.newEndTime
        session.mode = args.newMode
        session.centerId = args.newMode === 'OFFLINE' ? args.newCenterId : null
        // Same Zoom meeting with the new time, a new one when the session
        // moves online, none when it moves offline
        session.meeting = syncZoomMeeting(session, schedule.status !== 'DRAFT')
        schedule.updatedAt = new Date().toISOString()

        addHistory(
          schedule.id,
          'RESCHEDULED',
          performerName(api.getState()),
          schedule.status,
          schedule.status,
          `${session.name}: ${reason}`
        )
        return { data: structuredClone(schedule) }
      },
      invalidatesTags: (_result, _error, { scheduleId }) => [
        { type: 'LspSchedule', id: scheduleId },
        { type: 'LspSchedule', id: 'LIST' },
        { type: 'LspScheduleHistory', id: scheduleId },
        { type: 'LspScheduleCalendar', id: 'LIST' },
        { type: 'LspAssessorBookings', id: 'LIST' },
      ],
    }),

    cancelSchedule: builder.mutation<LspSchedule, CancelLspScheduleArgs>({
      queryFn: async ({ id, reason }, api) => {
        await mockDelay()
        const schedule = getSchedulesDb().schedules.find(
          (item) => item.id === id
        )
        if (!schedule) {
          return mockError(404, 'scheduleNotFound', 'Schedule not found.')
        }
        if (!canCancel(schedule.status)) {
          return mockError(
            409,
            'scheduleFrozen',
            'A cancelled or completed schedule cannot be changed.'
          )
        }
        const trimmed = reason.trim()
        if (!trimmed) {
          return mockError(400, 'reasonRequired', 'A reason is required.')
        }
        const from = schedule.status
        schedule.status = 'CANCELLED'
        // Zoom meetings of a cancelled schedule are deleted
        for (const session of schedule.sessions) session.meeting = null
        schedule.updatedAt = new Date().toISOString()
        addHistory(
          id,
          'CANCELLED',
          performerName(api.getState()),
          from,
          'CANCELLED',
          trimmed
        )
        return { data: structuredClone(schedule) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'LspSchedule', id },
        { type: 'LspSchedule', id: 'LIST' },
        { type: 'LspScheduleHistory', id },
        { type: 'LspScheduleCalendar', id: 'LIST' },
        { type: 'LspAssessorBookings', id: 'LIST' },
      ],
    }),

    setScheduleOpenState: builder.mutation<
      LspSchedule,
      SetLspScheduleOpenStateArgs
    >({
      queryFn: async ({ id, open }, api) => {
        await mockDelay()
        const schedule = getSchedulesDb().schedules.find(
          (item) => item.id === id
        )
        if (!schedule) {
          return mockError(404, 'scheduleNotFound', 'Schedule not found.')
        }
        if (open ? !canReopen(schedule.status) : !canClose(schedule.status)) {
          return mockError(
            409,
            'scheduleStateInvalid',
            'The schedule is not in a state that allows this action.'
          )
        }
        const from = schedule.status
        schedule.status = open ? 'OPEN' : 'CLOSED'
        schedule.updatedAt = new Date().toISOString()
        addHistory(
          id,
          open ? 'REOPENED' : 'CLOSED',
          performerName(api.getState()),
          from,
          schedule.status,
          null
        )
        return { data: structuredClone(schedule) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'LspSchedule', id },
        { type: 'LspSchedule', id: 'LIST' },
        { type: 'LspScheduleHistory', id },
        { type: 'LspScheduleCalendar', id: 'LIST' },
      ],
    }),

    // ── APL Verification (Module 11) ────────────────────────────────────────

    getAplVerifications: builder.query<
      ListResponse<LspAplVerificationListItem>,
      LspAplVerificationsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const rows = getAplVerificationsDb().list.map(toAplListItem)
        const result = runListQuery(rows, args, {
          searchFields: (row) => [
            row.fullName,
            row.agentCode,
            row.submissionNo,
            row.companyName,
          ],
          sorters: {
            submissionNo: (row) => row.submissionNo,
            fullName: (row) => row.fullName,
            agentCode: (row) => row.agentCode,
            companyName: (row) => row.companyName,
            scheme: (row) => row.scheme,
            formTrack: (row) => row.formTrack,
            scheduleCode: (row) => row.scheduleCode,
            submittedAt: (row) => row.submittedAt,
            waitingDays: (row) => row.waitingDays,
            documentsStatus: (row) =>
              row.documentsStatus.total === 0
                ? 1
                : row.documentsStatus.completed / row.documentsStatus.total,
            verificationStatus: (row) => row.verificationStatus,
            verifiedBy: (row) => row.verifiedBy,
          },
          predicate: (row) =>
            (!args.verificationStatus ||
              row.verificationStatus === args.verificationStatus) &&
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.formTrack || row.formTrack === args.formTrack) &&
            (!args.companyId || row.companyId === args.companyId) &&
            (!args.scheduleId || row.scheduleId === args.scheduleId) &&
            (!args.dateFrom || row.submittedAt.slice(0, 10) >= args.dateFrom) &&
            (!args.dateTo || row.submittedAt.slice(0, 10) <= args.dateTo) &&
            (args.waitingMoreThanDays === undefined ||
              (row.waitingDays ?? 0) > args.waitingMoreThanDays),
        })
        return { data: structuredClone(result) }
      },
      providesTags: (result) => [
        { type: 'LspAplVerification', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'LspAplVerification' as const,
          id,
        })),
      ],
    }),

    getAplVerification: builder.query<LspAplVerificationDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const detail = getAplVerificationsDb().details[id]
        return detail
          ? { data: structuredClone(detail) }
          : mockError(404, 'aplNotFound', 'Submission not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'LspAplVerification', id },
      ],
    }),

    getAplVerificationHistory: builder.query<LspAplHistoryItem[], string>({
      queryFn: async (id) => {
        await mockDelay()
        const { details, history } = getAplVerificationsDb()
        return details[id]
          ? { data: structuredClone(history[id] ?? []) }
          : mockError(404, 'aplNotFound', 'Submission not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'LspAplVerificationHistory', id },
      ],
    }),

    decideAplVerification: builder.mutation<
      LspAplVerificationDetail,
      DecideLspAplVerificationArgs
    >({
      queryFn: async (args, api) => {
        await mockDelay()
        const db = getAplVerificationsDb()
        const detail = db.details[args.id]
        const row = db.list.find((item) => item.id === args.id)
        if (!detail || !row) {
          return mockError(404, 'aplNotFound', 'Submission not found.')
        }
        if (!canDecideApl(detail.verificationStatus)) {
          return mockError(
            409,
            'aplStateInvalid',
            'The submission is not in a state that allows this action.'
          )
        }
        // Approve needs every checklist item met (SOW: checklist validation)
        if (
          args.decision === 'APPROVE' &&
          !isChecklistComplete(args.checklist)
        ) {
          return mockError(
            409,
            'aplChecklistIncomplete',
            'Every checklist item must be Yes, or N/A with a reason.'
          )
        }
        if (missingDecisionFields(args, args.checklist).length > 0) {
          return mockError(
            400,
            'aplDecisionIncomplete',
            'Required fields are missing.'
          )
        }

        const by = performerName(api.getState())
        const now = new Date().toISOString()
        const from = detail.verificationStatus
        const to = STATUS_AFTER_DECISION[args.decision]
        const comment = args.comment.trim()
        const question = args.clarificationText.trim()

        detail.verificationStatus = to
        detail.checklist = structuredClone(args.checklist)
        detail.notes = structuredClone(args.notes)
        for (const stored of detail.documents) {
          const update = args.documents.find((item) => item.id === stored.id)
          if (update) {
            stored.state = update.state
            stored.comment = update.comment
          }
        }
        detail.outcome = {
          decision: args.decision,
          comment,
          returnReasons: args.decision === 'RETURN' ? args.returnReasons : [],
          sectionsToCorrect:
            args.decision === 'RETURN' ? args.sectionsToCorrect : [],
          clarificationText: args.decision === 'CLARIFY' ? question : '',
          clarificationDueDate:
            args.decision === 'CLARIFY' ? args.clarificationDueDate : null,
          decidedBy: by,
          decidedAt: now,
        }
        row.verificationStatus = to
        row.verifiedBy = by

        const version = Math.max(
          1,
          ...detail.forms.flatMap((form) =>
            form.versions.map((item) => item.version)
          )
        )
        db.history[args.id] = [
          {
            id: `${args.id}-h${String(Date.now())}-${args.decision}`,
            date: now,
            action: APL_HISTORY_ACTION[args.decision],
            performedBy: by,
            role: 'LSP_ADMIN',
            fromStatus: from,
            toStatus: to,
            formVersion: version,
            comment: (args.decision === 'CLARIFY' ? question : comment) || null,
          },
          ...(db.history[args.id] ?? []),
        ]
        return { data: structuredClone(detail) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'LspAplVerification', id },
        { type: 'LspAplVerification', id: 'LIST' },
        { type: 'LspAplVerificationHistory', id },
      ],
    }),

    // ── Candidate Tracking (Module 17, read-only) ───────────────────────────

    getCandidates: builder.query<
      ListResponse<LspCandidateListItem>,
      LspCandidatesQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const result = runListQuery(getCandidatesDb().candidates, args, {
          searchFields: (row) => [row.fullName, row.agentCode, row.companyName],
          sorters: {
            fullName: (row) => row.fullName,
            agentCode: (row) => row.agentCode,
            companyName: (row) => row.companyName,
            scheme: (row) => row.scheme,
            formTrack: (row) => row.formTrack,
            currentStep: (row) => row.currentStep,
            scheduleCode: (row) => row.scheduleCode,
            assessorName: (row) => row.assessorName,
            overallStatus: (row) => row.overallStatus,
            updatedAt: (row) => row.updatedAt,
          },
          predicate: (row) =>
            (!args.stage || row.currentStep === args.stage) &&
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.formTrack || row.formTrack === args.formTrack) &&
            (!args.companyId || row.companyId === args.companyId) &&
            (!args.scheduleId || row.scheduleId === args.scheduleId) &&
            (!args.assessorId || row.assessorId === args.assessorId) &&
            (!args.overallStatus || row.overallStatus === args.overallStatus),
        })
        return { data: structuredClone(result) }
      },
      providesTags: (result) => [
        { type: 'LspCandidate', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'LspCandidate' as const,
          id,
        })),
      ],
    }),

    getCandidateTimeline: builder.query<LspCandidateTimeline, string>({
      queryFn: async (id) => {
        await mockDelay()
        const { candidates, timelines } = getCandidatesDb()
        const candidate = candidates.find((item) => item.id === id)
        const steps = timelines[id]
        return candidate && steps
          ? { data: structuredClone({ candidate, steps }) }
          : mockError(404, 'candidateNotFound', 'Candidate not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'LspCandidate', id }],
    }),

    // ── Reports (Module 17, read-only) ──────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    getLspReportCatalog: builder.query<LspReportCatalogItem[], void>({
      queryFn: async () => {
        await mockDelay()
        return { data: getLspReportCatalogItems() }
      },
      providesTags: [{ type: 'LspReport', id: 'CATALOG' }],
    }),

    getLspReport: builder.query<ListResponse<ReportRow>, LspReportQueryArgs>({
      queryFn: async (args) => {
        await mockDelay()
        const definition = getLspReportDefinition(args.report)
        if (!definition) {
          return mockError(404, 'reportNotFound', 'Report not found.')
        }
        const { dateField } = definition

        const data = runListQuery(getLspReportRows(args.report), args, {
          searchFields: (row) =>
            definition.columns.map(({ field }) => {
              const value = row[field]
              return typeof value === 'string' ? value : null
            }),
          sorters: Object.fromEntries(
            definition.columns.map(({ field }) => [
              field,
              (row: ReportRow) => row[field] ?? null,
            ])
          ),
          predicate: (row) => {
            if (!dateField) return true
            const value = row[dateField]
            const day = typeof value === 'string' ? value.slice(0, 10) : ''
            return (
              (!args.dateFrom || day >= args.dateFrom) &&
              (!args.dateTo || day <= args.dateTo)
            )
          },
        })
        return { data }
      },
      providesTags: (_result, _error, { report }) => [
        { type: 'LspReport', id: report },
      ],
    }),

    // ── Notifications (Module 9) ────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    getLspNotifications: builder.query<LspNotification[], void>({
      queryFn: async () => {
        await mockDelay()
        return { data: structuredClone(getNotificationsDb().notifications) }
      },
      providesTags: [{ type: 'LspNotification', id: 'LIST' }],
    }),

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    markAllLspNotificationsRead: builder.mutation<null, void>({
      queryFn: async () => {
        await mockDelay()
        for (const item of getNotificationsDb().notifications) item.read = true
        return { data: null }
      },
      invalidatesTags: [{ type: 'LspNotification', id: 'LIST' }],
    }),

    // ── Certificates (Module 16) ────────────────────────────────────────────

    getLspCertificates: builder.query<
      ListResponse<LspCertificateListItem>,
      LspCertificatesQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const result = runListQuery(getCertificatesDb().certificates, args, {
          searchFields: (row) => [
            row.certificateNo,
            row.fullName,
            row.agentCode,
            row.companyName,
          ],
          sorters: {
            certificateNo: (row) => row.certificateNo,
            fullName: (row) => row.fullName,
            companyName: (row) => row.companyName,
            scheme: (row) => row.scheme,
            result: (row) => row.result,
            issuedAt: (row) => row.issuedAt,
            validUntil: (row) => row.validUntil,
            status: (row) => row.status,
          },
          predicate: (row) =>
            (!args.status || row.status === args.status) &&
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.dateFrom ||
              (row.issuedAt !== null && row.issuedAt >= args.dateFrom)) &&
            (!args.dateTo ||
              (row.issuedAt !== null && row.issuedAt <= args.dateTo)),
        })
        return { data: structuredClone(result) }
      },
      providesTags: (result) => [
        { type: 'LspCertificate', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'LspCertificate' as const,
          id,
        })),
      ],
    }),

    getLspCertificateHistory: builder.query<
      LspCertificateHistoryItem[],
      string
    >({
      queryFn: async (id) => {
        await mockDelay()
        const { certificates, history } = getCertificatesDb()
        return certificates.some((item) => item.id === id)
          ? { data: structuredClone(history[id] ?? []) }
          : mockError(404, 'certificateNotFound', 'Certificate not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'LspCertificateHistory', id },
      ],
    }),

    getLspCertificateEmailLog: builder.query<
      LspCertificateEmailLogItem[],
      string
    >({
      queryFn: async (id) => {
        await mockDelay()
        const { certificates, emailLog } = getCertificatesDb()
        return certificates.some((item) => item.id === id)
          ? { data: structuredClone(emailLog[id] ?? []) }
          : mockError(404, 'certificateNotFound', 'Certificate not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'LspCertificateEmailLog', id },
      ],
    }),

    /** Email the certificate to the holder again (SOW: email certificate). */
    resendLspCertificate: builder.mutation<LspCertificateListItem, string>({
      queryFn: async (id, api) => {
        await mockDelay()
        const db = getCertificatesDb()
        const target = db.certificates.find((item) => item.id === id)
        if (!target) {
          return mockError(404, 'certificateNotFound', 'Certificate not found.')
        }
        if (!canDeliverCertificate(target.status)) {
          return mockError(
            409,
            'certificateNotDeliverable',
            'Only an issued certificate can be emailed.'
          )
        }
        const now = new Date().toISOString()
        const stamp = String(Date.now())
        const previous = db.emailLog[id]?.[0]
        db.emailLog[id] = [
          {
            id: `${id}-m${stamp}`,
            sentAt: now,
            recipientEmail:
              previous?.recipientEmail ??
              `${target.fullName.toLowerCase().replaceAll(' ', '.')}@example.com`,
            trigger: 'RESEND',
            deliveryStatus: 'SENT',
          },
          ...(db.emailLog[id] ?? []),
        ]
        db.history[id] = [
          {
            id: `${id}-h${stamp}`,
            date: now,
            action: 'RESENT',
            performedBy: performerName(api.getState()),
            comment: null,
          },
          ...(db.history[id] ?? []),
        ]
        target.status = 'EMAILED'
        return { data: structuredClone(target) }
      },
      invalidatesTags: (_result, _error, id) => [
        { type: 'LspCertificate', id },
        { type: 'LspCertificate', id: 'LIST' },
        { type: 'LspCertificateHistory', id },
        { type: 'LspCertificateEmailLog', id },
      ],
    }),

    // ── Enrollments (Modules 8 and 9) ───────────────────────────────────────

    getLspEnrollments: builder.query<
      ListResponse<LspEnrollmentListItem>,
      LspEnrollmentsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const rows = getEnrollmentsDb().enrollments.map(toEnrollmentListItem)
        const result = runListQuery(rows, args, {
          searchFields: (row) => [
            row.fullName,
            row.agentCode,
            row.nik,
            row.companyName,
            row.enrollmentNo,
          ],
          sorters: {
            enrollmentNo: (row) => row.enrollmentNo,
            fullName: (row) => row.fullName,
            agentCode: (row) => row.agentCode,
            companyName: (row) => row.companyName,
            scheme: (row) => row.scheme,
            formTrack: (row) => row.formTrack,
            scheduleCode: (row) => row.scheduleCode,
            sessionName: (row) => row.sessionName,
            sessionDate: (row) => row.sessionDate,
            enrolledBy: (row) => row.enrolledBy.name,
            enrollmentStatus: (row) => row.enrollmentStatus,
            invitationStatus: (row) => row.invitationStatus,
          },
          predicate: (row) =>
            (!args.scheduleId || row.scheduleId === args.scheduleId) &&
            (!args.enrollmentStatus ||
              row.enrollmentStatus === args.enrollmentStatus) &&
            (!args.invitationStatus ||
              row.invitationStatus === args.invitationStatus) &&
            (!args.companyId || row.companyId === args.companyId) &&
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.formTrack || row.formTrack === args.formTrack) &&
            (!args.dateFrom || row.sessionDate >= args.dateFrom) &&
            (!args.dateTo || row.sessionDate <= args.dateTo),
        })
        return { data: structuredClone(result) }
      },
      providesTags: (result) => [
        { type: 'LspEnrollment', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'LspEnrollment' as const,
          id,
        })),
      ],
    }),

    getLspEnrollmentHistory: builder.query<LspEnrollmentHistoryItem[], string>({
      queryFn: async (id) => {
        await mockDelay()
        const { enrollments, history } = getEnrollmentsDb()
        return enrollments.some((item) => item.id === id)
          ? { data: structuredClone(history[id] ?? []) }
          : mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'LspEnrollmentHistory', id },
      ],
    }),

    approveEnrollment: builder.mutation<
      LspEnrollmentListItem,
      ApproveLspEnrollmentArgs
    >({
      queryFn: async (args, api) => {
        await mockDelay()
        const target = getEnrollmentsDb().enrollments.find(
          (item) => item.id === args.id
        )
        if (!target) {
          return mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
        }
        if (!canDecideEnrollment(target.enrollmentStatus)) {
          return mockError(
            409,
            'enrollmentStateInvalid',
            'The enrollment is not in a state that allows this action.'
          )
        }
        const schedule = getSchedulesDb().schedules.find(
          (item) => item.id === target.scheduleId
        )
        const session = schedule?.sessions.find(
          (item) => item.id === target.sessionId
        )
        if (!schedule || !session || !target.sessionId) {
          return mockError(404, 'sessionNotFound', 'Session not found.')
        }
        // SOW: closed schedules accept no enrollments, capacity cannot be exceeded
        if (schedule.status !== 'OPEN') {
          return mockError(
            409,
            'scheduleNotOpen',
            'The schedule is not open for enrollment.'
          )
        }
        if (session.enrolledCount >= session.capacity) {
          return mockError(
            409,
            'sessionFull',
            'The session has no available seats.'
          )
        }
        const by = performerName(api.getState())
        target.enrollmentStatus = 'ENROLLED'
        adjustSessionSeats(target.scheduleId, target.sessionId, 1)
        addEnrollmentHistory(
          target.id,
          'APPROVED',
          by,
          'PENDING_APPROVAL',
          'ENROLLED',
          args.comment?.trim() ?? null
        )
        // Approval queues the invitation to the agent by default
        target.invitationStatus = 'QUEUED'
        target.invitationSentAt = new Date().toISOString()
        addEnrollmentHistory(
          target.id,
          'INVITATION_QUEUED',
          'System',
          'ENROLLED',
          'ENROLLED',
          null
        )
        return { data: structuredClone(toEnrollmentListItem(target)) }
      },
      invalidatesTags: (_result, _error, { id }) =>
        enrollmentInvalidations([id]),
    }),

    resendEnrollmentInvitation: builder.mutation<LspEnrollmentListItem, string>(
      {
        queryFn: async (id, api) => {
          await mockDelay()
          const target = getEnrollmentsDb().enrollments.find(
            (item) => item.id === id
          )
          if (!target) {
            return mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
          }
          if (!canResendInvitation(target.enrollmentStatus)) {
            return mockError(
              409,
              'invitationNotResendable',
              'An invitation can only be sent again for an enrolled candidate.'
            )
          }
          target.invitationStatus = 'QUEUED'
          target.invitationSentAt = new Date().toISOString()
          addEnrollmentHistory(
            target.id,
            'INVITATION_RESENT',
            performerName(api.getState()),
            target.enrollmentStatus,
            target.enrollmentStatus,
            null
          )
          return { data: structuredClone(toEnrollmentListItem(target)) }
        },
        invalidatesTags: (_result, _error, id) => enrollmentInvalidations([id]),
      }
    ),

    rejectEnrollment: builder.mutation<
      LspEnrollmentListItem,
      RejectLspEnrollmentArgs
    >({
      queryFn: async (args, api) => {
        await mockDelay()
        const target = getEnrollmentsDb().enrollments.find(
          (item) => item.id === args.id
        )
        if (!target) {
          return mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
        }
        if (!canDecideEnrollment(target.enrollmentStatus)) {
          return mockError(
            409,
            'enrollmentStateInvalid',
            'The enrollment is not in a state that allows this action.'
          )
        }
        const reason = args.reason.trim()
        if (!reason) {
          return mockError(400, 'reasonRequired', 'A reason is required.')
        }
        target.enrollmentStatus = 'REJECTED'
        addEnrollmentHistory(
          target.id,
          'REJECTED',
          performerName(api.getState()),
          'PENDING_APPROVAL',
          'REJECTED',
          reason
        )
        return { data: structuredClone(toEnrollmentListItem(target)) }
      },
      invalidatesTags: (_result, _error, { id }) =>
        enrollmentInvalidations([id]),
    }),
  }),
})

export const {
  useApproveEnrollmentMutation,
  useDecideAplVerificationMutation,
  useGetAplVerificationHistoryQuery,
  useGetAplVerificationQuery,
  useGetAplVerificationsQuery,
  useGetCandidatesQuery,
  useGetLspCertificateEmailLogQuery,
  useGetLspCertificateHistoryQuery,
  useGetLspCertificatesQuery,
  useResendLspCertificateMutation,
  useGetLspNotificationsQuery,
  useGetLspReportCatalogQuery,
  useGetLspReportQuery,
  useMarkAllLspNotificationsReadMutation,
  useGetCandidateTimelineQuery,
  useCancelScheduleMutation,
  useGetAssessorBookingsQuery,
  useGetLspEnrollmentHistoryQuery,
  useGetLspEnrollmentsQuery,
  useGetLspDashboardQuery,
  useGetScheduleCalendarQuery,
  useGetScheduleHistoryQuery,
  useGetScheduleQuery,
  useGetSchedulesQuery,
  useRejectEnrollmentMutation,
  useResendEnrollmentInvitationMutation,
  useRescheduleSessionMutation,
  useSaveScheduleMutation,
  useSetScheduleOpenStateMutation,
} = lspApi

export default lspApi
