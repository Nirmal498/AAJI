import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { getAssessmentCentersDb } from '@project/Mocks/AajiAdmin/assessmentCentersDb'
import { getCertificationSchemesDb } from '@project/Mocks/AajiAdmin/certificationSchemesDb'
import { getCompetencyLevelsDb } from '@project/Mocks/AajiAdmin/competencyLevelsDb'
import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import { getLspDashboard } from '@project/Mocks/LspAdmin/dashboardDb'
import { getEnrollmentsDb } from '@project/Mocks/LspAdmin/enrollmentsDb'
import {
  getSchedulesDb,
  nextScheduleCode,
} from '@project/Mocks/LspAdmin/schedulesDb'
import { syncZoomMeeting } from '@project/Mocks/LspAdmin/zoomMeetings'
import { canDecideEnrollment } from '@project/Pages/Lsp/Enrollments/enrollmentRules'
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
import type { ListResponse, Scheme } from '@project/Types/Features/admin'
import type {
  ApproveLspEnrollmentArgs,
  CancelLspScheduleArgs,
  LspAssessorBooking,
  LspCalendarEvent,
  LspCalendarQueryArgs,
  LspDashboardSummary,
  LspEnrollmentHistoryAction,
  LspEnrollmentHistoryItem,
  LspEnrollmentListItem,
  LspEnrollmentRecord,
  LspEnrollmentsQueryArgs,
  LspEnrollmentStatus,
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
          },
          predicate: (row) =>
            (!args.scheduleId || row.scheduleId === args.scheduleId) &&
            (!args.enrollmentStatus ||
              row.enrollmentStatus === args.enrollmentStatus) &&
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
        return { data: structuredClone(toEnrollmentListItem(target)) }
      },
      invalidatesTags: (_result, _error, { id }) =>
        enrollmentInvalidations([id]),
    }),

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
  useRescheduleSessionMutation,
  useSaveScheduleMutation,
  useSetScheduleOpenStateMutation,
} = lspApi

export default lspApi
