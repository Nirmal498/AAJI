import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { getAgentApprovalsDb } from '@project/Mocks/AajiAdmin/agentApprovalsDb'
import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import {
  findOwnAgent,
  getOwnAgentRows,
  toPicDetail,
  toPicListItem,
} from '@project/Mocks/CompanyPic/companyPicAgents'
import {
  getDepositSummary,
  validateTopUp,
} from '@project/Mocks/CompanyPic/companyPicDeposits'
import {
  type EnrollmentError,
  getEligibleCandidates,
  getEnrollmentSummary,
  getOwnEnrollments,
  isOpenForEnrollment,
  planPlacements,
  promoteWaitlist,
  toEnrollmentDetail,
  toEnrollmentListItem,
  toPublicPlacement,
  toSchedule,
  validateEnrollment,
} from '@project/Mocks/CompanyPic/companyPicEnrollments'
import {
  getActiveSchemeCodes,
  getApplicableForms,
  getSchemeAssignmentItems,
  toSchemeAssignmentDetail,
} from '@project/Mocks/CompanyPic/companyPicSchemeAssignments'
import { getCompanyPicDashboard } from '@project/Mocks/CompanyPic/dashboardDb'
import { getDepositsDb } from '@project/Mocks/CompanyPic/depositsDb'
import { getEnrollmentsDb } from '@project/Mocks/CompanyPic/enrollmentsDb'
import { selectUserDisplayName } from '@project/Store/Feature'
import type { RootState } from '@project/Store/store'
import type { ListResponse } from '@project/Types/Features/admin'
import type {
  ApplicableForm,
  AssessmentSchedule,
  CancelEnrollmentArgs,
  CompanyPicAgentApprovalDetail,
  CompanyPicAgentApprovalListItem,
  CompanyPicAgentApprovalsQueryArgs,
  CompanyPicApprovalHistoryItem,
  CompanyPicDashboardSummary,
  DecideCompanyPicAgentApprovalArgs,
  DepositDetail,
  DepositListItem,
  DepositQueryArgs,
  DepositSummary,
  EligibleCandidate,
  EnrollCandidatesArgs,
  EnrollCandidatesResult,
  EnrollmentDetail,
  EnrollmentListItem,
  EnrollmentQueryArgs,
  EnrollmentSummary,
  ResubmitDepositArgs,
  ScheduleQueryArgs,
  SchemeAssignmentDetail,
  SchemeAssignmentFormsArgs,
  SchemeAssignmentItem,
  SchemeAssignmentQueryArgs,
  SubmitDepositArgs,
  TransferEnrollmentArgs,
  UpdateSchemeAssignmentArgs,
} from '@project/Types/Features/companyPic'

// ─── Tags ─────────────────────────────────────────────────────────────────────

export type CompanyPicApiTagType =
  | 'CompanyPicDashboard'
  | 'CompanyPicAgentApproval'
  | 'CompanyPicAgentApprovalHistory'
  | 'CompanyPicSchemeAssignment'
  | 'CompanyPicDeposit'
  | 'CompanyPicEnrollment'

/** Letters, digits and hyphens, 5 to 30 characters (Admin codes look like UC-JK3-0001-138). */
const UNIQUE_CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{4,29}$/

/** Every view that shows seats, waitlists or eligible agents. */
const ENROLLMENT_CHANGED = [
  { type: 'CompanyPicEnrollment' as const, id: 'LIST' },
  { type: 'CompanyPicEnrollment' as const, id: 'SUMMARY' },
  { type: 'CompanyPicEnrollment' as const, id: 'ELIGIBLE' },
  { type: 'CompanyPicEnrollment' as const, id: 'SCHEDULES' },
  { type: 'CompanyPicEnrollment' as const, id: 'PREVIEW' },
  { type: 'CompanyPicDashboard' as const, id: 'SUMMARY' },
]

const summarise = (
  placements: EnrollCandidatesResult['placements']
): EnrollCandidatesResult => ({
  placements,
  enrolled: placements.filter((item) => item.sessionId !== null).length,
  waitlisted: placements.filter((item) => item.sessionId === null).length,
})

/** Enrollment errors carry the agent names the client shows in the message. */
const enrollmentError = ({
  status,
  code,
  message,
  names,
}: EnrollmentError) => ({
  error: { status, data: { code, message, names: names ?? [] } },
})

const baseQuery = fetchBaseQuery({ baseUrl: '' })

const performerName = (state: unknown): string =>
  selectUserDisplayName(state as RootState) || 'Company PIC'

const companyPicApi = createApi({
  reducerPath: 'companyPicApi',
  baseQuery,
  tagTypes: [
    'CompanyPicDashboard',
    'CompanyPicAgentApproval',
    'CompanyPicAgentApprovalHistory',
    'CompanyPicSchemeAssignment',
    'CompanyPicDeposit',
    'CompanyPicEnrollment',
  ] satisfies CompanyPicApiTagType[],
  keepUnusedDataFor: 60,

  endpoints: (builder) => ({
    // ── Dashboard (Module 2) ────────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
    getCompanyPicDashboard: builder.query<CompanyPicDashboardSummary, void>({
      queryFn: async () => {
        await mockDelay()
        return { data: getCompanyPicDashboard() }
      },
      providesTags: [{ type: 'CompanyPicDashboard', id: 'SUMMARY' }],
    }),

    // ── Agent Approvals (Module 2) ──────────────────────────────────────────
    // Reads and writes the same store as the AAJI Admin (see companyPicAgents).

    getCompanyPicAgentApprovals: builder.query<
      ListResponse<CompanyPicAgentApprovalListItem>,
      CompanyPicAgentApprovalsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const list = getOwnAgentRows().map(toPicListItem)

        const data = runListQuery(list, args, {
          searchFields: (row) => [
            row.fullName,
            row.agentCode,
            row.nik,
            row.officeCity,
          ],
          sorters: {
            sequenceNumber: (row) => row.sequenceNumber,
            fullName: (row) => row.fullName,
            agentCode: (row) => row.agentCode,
            nik: (row) => row.nik,
            officeCity: (row) => row.officeCity,
            position: (row) => row.position,
            productType: (row) => row.productType,
            classification: (row) => row.classification,
            scheme: (row) => row.scheme ?? '',
            picApproval: (row) => row.picApproval.status,
            adminApproval: (row) => row.adminApproval.status,
            submittedAt: (row) => row.submittedAt,
          },
          predicate: (row) =>
            (!args.picApproval ||
              row.picApproval.status === args.picApproval) &&
            (!args.adminApproval ||
              row.adminApproval.status === args.adminApproval) &&
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.classification ||
              row.classification === args.classification) &&
            (!args.position || row.position === args.position) &&
            (!args.productType || row.productType === args.productType) &&
            (!args.officeCity || row.officeCity === args.officeCity) &&
            (!args.submittedFrom ||
              row.submittedAt.slice(0, 10) >= args.submittedFrom) &&
            (!args.submittedTo ||
              row.submittedAt.slice(0, 10) <= args.submittedTo),
        })
        return { data: structuredClone(data) }
      },
      providesTags: (result) => [
        { type: 'CompanyPicAgentApproval', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'CompanyPicAgentApproval' as const,
          id,
        })),
      ],
    }),

    getCompanyPicAgentApproval: builder.query<
      CompanyPicAgentApprovalDetail,
      string
    >({
      queryFn: async (id) => {
        await mockDelay()
        const own = findOwnAgent(id)
        return own
          ? { data: structuredClone(toPicDetail(own.detail)) }
          : mockError(404, 'notFound', 'Agent registration not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'CompanyPicAgentApproval', id },
      ],
    }),

    getCompanyPicAgentApprovalHistory: builder.query<
      CompanyPicApprovalHistoryItem[],
      string
    >({
      queryFn: async (id) => {
        await mockDelay()
        const own = findOwnAgent(id)
        const history = own ? getAgentApprovalsDb().history[id] : undefined
        return history
          ? { data: structuredClone(history) }
          : mockError(404, 'notFound', 'Agent registration not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'CompanyPicAgentApprovalHistory', id },
      ],
    }),

    decideCompanyPicAgentApproval: builder.mutation<
      CompanyPicAgentApprovalDetail,
      DecideCompanyPicAgentApprovalArgs
    >({
      queryFn: async ({ id, decision, comment, scheme, formTrack }, api) => {
        await mockDelay()
        const own = findOwnAgent(id)
        if (!own) {
          return mockError(404, 'notFound', 'Agent registration not found.')
        }
        const { row, detail } = own
        if (detail.picApproval.status !== 'PENDING') {
          return mockError(
            409,
            'alreadyDecided',
            'A decision has already been recorded.'
          )
        }
        const trimmed = comment?.trim() ?? ''
        if (decision !== 'APPROVED' && !trimmed) {
          return mockError(400, 'commentRequired', 'A comment is required.')
        }
        if (decision === 'APPROVED' && !scheme) {
          return mockError(400, 'schemeRequired', 'A scheme is required.')
        }
        const by = performerName(api.getState())
        const now = new Date().toISOString()
        if (decision === 'APPROVED' && scheme) {
          detail.scheme = scheme
          row.scheme = scheme
          if (formTrack) detail.formTrack = formTrack
        }
        detail.picApproval = {
          status: decision,
          decidedBy: by,
          decidedAt: now,
          comment: trimmed || null,
        }
        row.picApproval = { status: decision }
        const db = getAgentApprovalsDb()
        db.history[id] = [
          {
            id: `${id}-h${String(Date.now())}`,
            date: now,
            action: `PIC_${decision}`,
            performedBy: by,
            role: 'COMPANY_PIC',
            fromStatus: 'PENDING',
            toStatus: decision,
            comment: trimmed || null,
          },
          ...(db.history[id] ?? []),
        ]
        return { data: structuredClone(toPicDetail(detail)) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'CompanyPicAgentApproval', id },
        { type: 'CompanyPicAgentApproval', id: 'LIST' },
        { type: 'CompanyPicAgentApprovalHistory', id },
        { type: 'CompanyPicDashboard', id: 'SUMMARY' },
      ],
    }),

    // ── Scheme & Form Assignment (Module 10) ───────────────────────────────
    // A view over the shared agent registrations (see companyPicSchemeAssignments).

    getSchemeAssignments: builder.query<
      ListResponse<SchemeAssignmentItem>,
      SchemeAssignmentQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getSchemeAssignmentItems(), args, {
          searchFields: (row) => [row.agentCode, row.fullName, row.uniqueCode],
          sorters: {
            agentCode: (row) => row.agentCode,
            fullName: (row) => row.fullName,
            classification: (row) => row.classification,
            scheme: (row) => row.scheme ?? '',
            competencyLevel: (row) => row.competencyLevel ?? '',
            formTrack: (row) => row.formTrack,
            uniqueCode: (row) => row.uniqueCode ?? '',
            formCount: (row) => row.formCount,
            status: (row) => row.status,
            adminApproval: (row) => row.adminApproval.status,
            approvedAt: (row) => row.approvedAt ?? '',
          },
          predicate: (row) =>
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.formTrack || row.formTrack === args.formTrack) &&
            (!args.status || row.status === args.status) &&
            (!args.classification ||
              row.classification === args.classification) &&
            (!args.adminApproval ||
              row.adminApproval.status === args.adminApproval),
        })
        return { data: structuredClone(data) }
      },
      providesTags: (result) => [
        { type: 'CompanyPicSchemeAssignment', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'CompanyPicSchemeAssignment' as const,
          id,
        })),
      ],
    }),

    getSchemeAssignment: builder.query<SchemeAssignmentDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const own = findOwnAgent(id)
        return own?.detail.picApproval.status === 'APPROVED'
          ? { data: toSchemeAssignmentDetail(own.detail) }
          : mockError(404, 'notFound', 'Scheme assignment not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'CompanyPicSchemeAssignment', id },
      ],
    }),

    /** Forms that apply to a scheme and form track, for the live preview. */
    getSchemeAssignmentForms: builder.query<
      ApplicableForm[],
      SchemeAssignmentFormsArgs
    >({
      queryFn: async ({ scheme, formTrack }) => {
        await mockDelay()
        return { data: getApplicableForms(scheme, formTrack) }
      },
    }),

    updateSchemeAssignment: builder.mutation<
      SchemeAssignmentDetail,
      UpdateSchemeAssignmentArgs
    >({
      queryFn: async ({ id, scheme, formTrack, uniqueCode }) => {
        await mockDelay()
        const own = findOwnAgent(id)
        if (own?.detail.picApproval.status !== 'APPROVED') {
          return mockError(404, 'notFound', 'Scheme assignment not found.')
        }
        const { row, detail } = own
        const current = toSchemeAssignmentDetail(detail)
        if (!current.editable) {
          return mockError(
            409,
            'assignmentLocked',
            'The AAJI Admin has already decided on this registration.'
          )
        }
        if (!getActiveSchemeCodes().includes(scheme)) {
          return mockError(
            400,
            'schemeInvalid',
            'This scheme is not available.'
          )
        }
        const code = uniqueCode.trim().toUpperCase()
        if (!UNIQUE_CODE_PATTERN.test(code)) {
          return mockError(
            400,
            'uniqueCodeInvalid',
            'The unique code is invalid.'
          )
        }
        const taken = Object.values(getAgentApprovalsDb().details).some(
          (other) => other.id !== id && other.uniqueCode === code
        )
        if (taken) {
          return mockError(
            409,
            'uniqueCodeTaken',
            'This unique code is already used.'
          )
        }
        detail.scheme = scheme
        row.scheme = scheme
        detail.formTrack = formTrack
        detail.uniqueCode = code
        return { data: toSchemeAssignmentDetail(detail) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'CompanyPicSchemeAssignment', id },
        { type: 'CompanyPicSchemeAssignment', id: 'LIST' },
        { type: 'CompanyPicAgentApproval', id },
        { type: 'CompanyPicAgentApproval', id: 'LIST' },
      ],
    }),

    // ── Deposit Top-Up (Module 4) ────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
    getDepositSummary: builder.query<DepositSummary, void>({
      queryFn: async () => {
        await mockDelay()
        return { data: getDepositSummary() }
      },
      providesTags: [{ type: 'CompanyPicDeposit', id: 'SUMMARY' }],
    }),

    getDeposits: builder.query<ListResponse<DepositListItem>, DepositQueryArgs>(
      {
        queryFn: async (args) => {
          await mockDelay()
          const data = runListQuery(getDepositsDb().list, args, {
            searchFields: (row) => [row.bankReference],
            sorters: {
              submittedAt: (row) => row.submittedAt,
              transferDate: (row) => row.transferDate,
              amount: (row) => row.amount,
              bankReference: (row) => row.bankReference,
              status: (row) => row.status,
            },
            predicate: (row) => !args.status || row.status === args.status,
          })
          return { data: structuredClone(data) }
        },
        providesTags: (result) => [
          { type: 'CompanyPicDeposit', id: 'LIST' },
          ...(result?.data ?? []).map(({ id }) => ({
            type: 'CompanyPicDeposit' as const,
            id,
          })),
        ],
      }
    ),

    getDeposit: builder.query<DepositDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const detail = getDepositsDb().details[id]
        return detail
          ? { data: structuredClone(detail) }
          : mockError(404, 'depositNotFound', 'Top-up not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'CompanyPicDeposit', id },
      ],
    }),

    submitDeposit: builder.mutation<DepositDetail, SubmitDepositArgs>({
      queryFn: async (args, api) => {
        await mockDelay()
        const checked = validateTopUp(args)
        if ('error' in checked) {
          const { status, code, message } = checked.error
          return mockError(status, code, message)
        }
        const { values } = checked
        const db = getDepositsDb()
        const now = new Date().toISOString()
        const by = performerName(api.getState())
        const id = `cp-dp-${String(Date.now())}`
        const item: DepositListItem = {
          id,
          submittedAt: now,
          transferDate: values.transferDate,
          amount: values.amount,
          currency: 'IDR',
          bankReference: values.bankReference,
          status: 'PENDING',
          remark: null,
        }
        const detail: DepositDetail = {
          ...item,
          submittedBy: by,
          proof: values.proof,
          verifiedBy: null,
          verifiedAt: null,
          history: [
            {
              id: `${id}-h1`,
              date: now,
              action: 'SUBMITTED',
              performedBy: by,
              comment: null,
            },
          ],
        }
        db.list.unshift(item)
        db.details[id] = detail
        return { data: structuredClone(detail) }
      },
      invalidatesTags: [
        { type: 'CompanyPicDeposit', id: 'LIST' },
        { type: 'CompanyPicDeposit', id: 'SUMMARY' },
        { type: 'CompanyPicDashboard', id: 'SUMMARY' },
      ],
    }),

    /** SOW Module 4: correct and resubmit a top-up Finance returned. */
    resubmitDeposit: builder.mutation<DepositDetail, ResubmitDepositArgs>({
      queryFn: async ({ id, ...args }, api) => {
        await mockDelay()
        const db = getDepositsDb()
        const detail = db.details[id]
        const row = db.list.find((item) => item.id === id)
        if (!detail || !row) {
          return mockError(404, 'depositNotFound', 'Top-up not found.')
        }
        if (detail.status !== 'RETURNED') {
          return mockError(
            409,
            'depositNotReturned',
            'Only a returned top-up can be resubmitted.'
          )
        }
        const checked = validateTopUp(args, id)
        if ('error' in checked) {
          const { status, code, message } = checked.error
          return mockError(status, code, message)
        }
        const { values } = checked
        const now = new Date().toISOString()
        const by = performerName(api.getState())
        Object.assign(row, {
          submittedAt: now,
          transferDate: values.transferDate,
          amount: values.amount,
          bankReference: values.bankReference,
          status: 'PENDING',
          remark: null,
        } satisfies Partial<DepositListItem>)
        Object.assign(detail, row, {
          submittedBy: by,
          proof: values.proof,
          verifiedBy: null,
          verifiedAt: null,
        })
        detail.history = [
          {
            id: `${id}-h${String(Date.now())}`,
            date: now,
            action: 'RESUBMITTED',
            performedBy: by,
            comment: null,
          },
          ...detail.history,
        ]
        return { data: structuredClone(detail) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'CompanyPicDeposit', id },
        { type: 'CompanyPicDeposit', id: 'LIST' },
        { type: 'CompanyPicDeposit', id: 'SUMMARY' },
        { type: 'CompanyPicDashboard', id: 'SUMMARY' },
      ],
    }),

    // ── Candidate Enrollment (Module 8) ─────────────────────────────────────
    // Rules live in companyPicEnrollments; schedules belong to the LSP Admin.

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
    getEnrollmentSummary: builder.query<EnrollmentSummary, void>({
      queryFn: async () => {
        await mockDelay()
        return { data: getEnrollmentSummary() }
      },
      providesTags: [{ type: 'CompanyPicEnrollment', id: 'SUMMARY' }],
    }),

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
    getEligibleCandidates: builder.query<EligibleCandidate[], void>({
      queryFn: async () => {
        await mockDelay()
        return { data: getEligibleCandidates() }
      },
      providesTags: [{ type: 'CompanyPicEnrollment', id: 'ELIGIBLE' }],
    }),

    getAssessmentSchedules: builder.query<
      AssessmentSchedule[],
      ScheduleQueryArgs
    >({
      queryFn: async ({ scheme, mode }) => {
        await mockDelay()
        const data = getEnrollmentsDb()
          .schedules.filter(
            (item) =>
              (!scheme || item.scheme === scheme) &&
              (!mode || item.mode === mode)
          )
          .map((item) => ({
            ...toSchedule(item),
            // Past the registration deadline counts as closed for enrollment
            status: isOpenForEnrollment(item)
              ? item.status
              : ('CLOSED' as const),
          }))
          .sort((x, y) => x.startDate.localeCompare(y.startDate))
        return { data }
      },
      providesTags: [{ type: 'CompanyPicEnrollment', id: 'SCHEDULES' }],
    }),

    getEnrollments: builder.query<
      ListResponse<EnrollmentListItem>,
      EnrollmentQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const rows = getOwnEnrollments().flatMap((record) => {
          const item = toEnrollmentListItem(record)
          return item ? [item] : []
        })
        const data = runListQuery(rows, args, {
          searchFields: (row) => [
            row.fullName,
            row.agentCode,
            row.scheduleCode,
          ],
          sorters: {
            fullName: (row) => row.fullName,
            scheme: (row) => row.scheme,
            scheduleCode: (row) => row.scheduleCode,
            sessionDate: (row) => row.sessionDate ?? '9999',
            assessorName: (row) => row.assessorName ?? '',
            status: (row) => row.status,
            enrolledAt: (row) => row.enrolledAt,
          },
          predicate: (row) =>
            (!args.status || row.status === args.status) &&
            (!args.scheme || row.scheme === args.scheme),
        })
        return { data: structuredClone(data) }
      },
      providesTags: (result) => [
        { type: 'CompanyPicEnrollment', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'CompanyPicEnrollment' as const,
          id,
        })),
      ],
    }),

    getEnrollment: builder.query<EnrollmentDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const record = getOwnEnrollments().find((item) => item.id === id)
        const detail = record ? toEnrollmentDetail(record) : null
        return detail
          ? { data: detail }
          : mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'CompanyPicEnrollment', id },
      ],
    }),

    /** Where the selected agents would go, without saving. */
    previewEnrollment: builder.query<
      EnrollCandidatesResult,
      EnrollCandidatesArgs
    >({
      queryFn: async ({ scheduleId, agentIds }) => {
        await mockDelay()
        const checked = validateEnrollment(scheduleId, agentIds)
        if ('error' in checked) return enrollmentError(checked.error)
        const placements = planPlacements(checked.record, checked.agents).map(
          toPublicPlacement
        )
        return { data: summarise(placements) }
      },
      providesTags: [{ type: 'CompanyPicEnrollment', id: 'PREVIEW' }],
    }),

    enrollCandidates: builder.mutation<
      EnrollCandidatesResult,
      EnrollCandidatesArgs
    >({
      queryFn: async ({ scheduleId, agentIds }, api) => {
        await mockDelay()
        const checked = validateEnrollment(scheduleId, agentIds)
        if ('error' in checked) return enrollmentError(checked.error)
        const by = performerName(api.getState())
        const now = new Date().toISOString()
        const planned = planPlacements(checked.record, checked.agents)
        const db = getEnrollmentsDb()
        planned.forEach((placement, index) => {
          const id = `cp-en-${String(Date.now())}-${String(index)}`
          const waitlisted = placement.sessionId === null
          db.enrollments.push({
            id,
            agentId: placement.agentId,
            scheduleId,
            sessionId: placement.sessionId,
            assessorId: placement.assessorId,
            status: waitlisted ? 'WAITLISTED' : 'PENDING_APPROVAL',
            enrolledAt: now,
            waitlistPosition: placement.waitlistPosition,
            cancellationReason: null,
            history: [
              {
                id: `${id}-h1`,
                date: now,
                action: waitlisted ? 'WAITLISTED' : 'ENROLLED',
                performedBy: by,
                comment: null,
              },
            ],
          })
        })
        return { data: summarise(planned.map(toPublicPlacement)) }
      },
      invalidatesTags: ENROLLMENT_CHANGED,
    }),

    /** SOW Module 8: move an enrollment to another schedule of the same scheme. */
    transferEnrollment: builder.mutation<
      EnrollmentDetail,
      TransferEnrollmentArgs
    >({
      queryFn: async ({ id, scheduleId }, api) => {
        await mockDelay()
        const record = getOwnEnrollments().find((item) => item.id === id)
        const current = record ? toEnrollmentListItem(record) : null
        if (!record || !current) {
          return mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
        }
        if (!current.changeable) {
          return mockError(
            409,
            'enrollmentLocked',
            'This enrollment can no longer be changed.'
          )
        }
        if (scheduleId === record.scheduleId) {
          return mockError(400, 'sameSchedule', 'Choose another schedule.')
        }
        const target = getEnrollmentsDb().schedules.find(
          (item) => item.id === scheduleId
        )
        if (!target) {
          return mockError(404, 'scheduleNotFound', 'Schedule not found.')
        }
        if (!isOpenForEnrollment(target)) {
          return mockError(409, 'scheduleClosed', 'This schedule is closed.')
        }
        if (target.scheme !== current.scheme) {
          return mockError(
            400,
            'schemeMismatch',
            'The agent scheme does not match the schedule.'
          )
        }
        const [placement] = planPlacements(target, [
          {
            id: record.agentId,
            fullName: current.fullName,
            agentCode: current.agentCode,
          },
        ])
        if (!placement?.sessionId) {
          return mockError(409, 'noSeats', 'No seat is free in this schedule.')
        }
        const by = performerName(api.getState())
        const now = new Date().toISOString()
        const from = current.scheduleCode
        const releasedFrom = record.scheduleId
        record.scheduleId = target.id
        record.sessionId = placement.sessionId
        record.assessorId = placement.assessorId
        record.status = 'PENDING_APPROVAL'
        record.waitlistPosition = null
        record.history.unshift({
          id: `${id}-h${String(Date.now())}`,
          date: now,
          action: 'TRANSFERRED',
          performedBy: by,
          comment: `${from} → ${target.code}`,
        })
        // The old schedule may now have a free seat for its waitlist
        promoteWaitlist(releasedFrom, by, now)
        const detail = toEnrollmentDetail(record)
        return detail
          ? { data: detail }
          : mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
      },
      invalidatesTags: (_result, _error, { id }) => [
        ...ENROLLMENT_CHANGED,
        { type: 'CompanyPicEnrollment', id },
      ],
    }),

    cancelEnrollment: builder.mutation<EnrollmentDetail, CancelEnrollmentArgs>({
      queryFn: async ({ id, reason }, api) => {
        await mockDelay()
        const record = getOwnEnrollments().find((item) => item.id === id)
        const current = record ? toEnrollmentListItem(record) : null
        if (!record || !current) {
          return mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
        }
        if (!current.changeable) {
          return mockError(
            409,
            'enrollmentLocked',
            'This enrollment can no longer be changed.'
          )
        }
        const trimmed = reason.trim()
        if (trimmed === '') {
          return mockError(400, 'reasonRequired', 'A reason is required.')
        }
        const by = performerName(api.getState())
        const now = new Date().toISOString()
        const wasSeated = record.sessionId !== null
        record.status = 'CANCELLED'
        record.cancellationReason = trimmed
        record.waitlistPosition = null
        record.history.unshift({
          id: `${id}-h${String(Date.now())}`,
          date: now,
          action: 'CANCELLED',
          performedBy: by,
          comment: trimmed,
        })
        // A released seat goes to the first agent on the waitlist
        if (wasSeated) promoteWaitlist(record.scheduleId, by, now)
        else promoteWaitlist(record.scheduleId, by, now)
        const detail = toEnrollmentDetail(record)
        return detail
          ? { data: detail }
          : mockError(404, 'enrollmentNotFound', 'Enrollment not found.')
      },
      invalidatesTags: (_result, _error, { id }) => [
        ...ENROLLMENT_CHANGED,
        { type: 'CompanyPicEnrollment', id },
      ],
    }),
  }),
})

export const {
  useGetCompanyPicDashboardQuery,
  useGetCompanyPicAgentApprovalsQuery,
  useGetCompanyPicAgentApprovalQuery,
  useGetCompanyPicAgentApprovalHistoryQuery,
  useDecideCompanyPicAgentApprovalMutation,
  useGetSchemeAssignmentsQuery,
  useGetSchemeAssignmentQuery,
  useGetSchemeAssignmentFormsQuery,
  useUpdateSchemeAssignmentMutation,
  useGetDepositSummaryQuery,
  useGetDepositsQuery,
  useGetDepositQuery,
  useSubmitDepositMutation,
  useResubmitDepositMutation,
  useGetEnrollmentSummaryQuery,
  useGetEligibleCandidatesQuery,
  useGetAssessmentSchedulesQuery,
  useGetEnrollmentsQuery,
  useGetEnrollmentQuery,
  usePreviewEnrollmentQuery,
  useEnrollCandidatesMutation,
  useTransferEnrollmentMutation,
  useCancelEnrollmentMutation,
} = companyPicApi

export default companyPicApi
