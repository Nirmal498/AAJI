import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import { getCompanyPicDb } from '@project/Mocks/CompanyPic/companyPicDb'
import { selectUserDisplayName } from '@project/Store/Feature'
import type { RootState } from '@project/Store/store'
import type { ListResponse } from '@project/Types/Features/admin'
import type {
  CompanyPicAgentApprovalDetail,
  CompanyPicAgentApprovalListItem,
  CompanyPicAgentApprovalsQueryArgs,
  CompanyPicApprovalHistoryItem,
  CompanyPicDashboardSummary,
  DecideCompanyPicAgentApprovalArgs,
  DepositDetail,
  DepositListItem,
  DepositQueryArgs,
  EnrollmentDetail,
  EnrollmentListItem,
  EnrollmentQueryArgs,
  SchemeAssignmentDetail,
  SchemeAssignmentItem,
  SchemeAssignmentQueryArgs,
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
        const db = getCompanyPicDb()
        return { data: structuredClone(db.dashboard) }
      },
      providesTags: [{ type: 'CompanyPicDashboard', id: 'SUMMARY' }],
    }),

    // ── Agent Approvals (Module 2) ──────────────────────────────────────────

    getCompanyPicAgentApprovals: builder.query<
      ListResponse<CompanyPicAgentApprovalListItem>,
      CompanyPicAgentApprovalsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const { list } = getCompanyPicDb().agentApprovals

        const data = runListQuery(list, args, {
          searchFields: (row) => [row.fullName, row.agentCode, row.nik],
          sorters: {
            sequenceNumber: (row) => row.sequenceNumber,
            fullName: (row) => row.fullName,
            agentCode: (row) => row.agentCode,
            nik: (row) => row.nik,
            position: (row) => row.position,
            productType: (row) => row.productType,
            classification: (row) => row.classification,
            scheme: (row) => row.scheme ?? '',
            picApproval: (row) => row.picApproval.status,
            submittedAt: (row) => row.submittedAt,
          },
          predicate: (row) =>
            (!args.picApproval ||
              row.picApproval.status === args.picApproval) &&
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.classification ||
              row.classification === args.classification) &&
            (!args.position || row.position === args.position) &&
            (!args.productType || row.productType === args.productType),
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
        const detail = getCompanyPicDb().agentApprovals.details[id]
        return detail
          ? { data: structuredClone(detail) }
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
        const history = getCompanyPicDb().agentApprovals.history[id]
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
      queryFn: async ({ id, decision, comment }, api) => {
        await mockDelay()
        const db = getCompanyPicDb()
        const detail = db.agentApprovals.details[id]
        const row = db.agentApprovals.list.find((item) => item.id === id)
        if (!detail || !row) {
          return mockError(404, 'notFound', 'Agent registration not found.')
        }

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

        const by = performerName(api.getState())
        const now = new Date().toISOString()

        detail.picApproval = {
          status: decision,
          decidedBy: by,
          decidedAt: now,
          comment: trimmed || null,
        }
        row.picApproval = { status: decision }

        db.agentApprovals.history[id] = [
          {
            id: `${id}-h${String(Date.now())}`,
            date: now,
            action:
              decision === 'APPROVED'
                ? 'PIC_APPROVED'
                : decision === 'REJECTED'
                  ? 'PIC_REJECTED'
                  : 'PIC_RETURNED',
            performedBy: by,
            role: 'COMPANY_PIC',
            fromStatus: 'PENDING',
            toStatus: decision,
            comment: trimmed || null,
          },
          ...(db.agentApprovals.history[id] ?? []),
        ]

        return { data: structuredClone(detail) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'CompanyPicAgentApproval', id },
        { type: 'CompanyPicAgentApproval', id: 'LIST' },
        { type: 'CompanyPicAgentApprovalHistory', id },
      ],
    }),

    // ── Scheme & Form Assignment (Module 10) ───────────────────────────────

    getSchemeAssignments: builder.query<
      ListResponse<SchemeAssignmentItem>,
      SchemeAssignmentQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const { list } = getCompanyPicDb().schemeAssignment

        const data = runListQuery(list, args, {
          searchFields: (row) => [row.agentCode, row.fullName],
          sorters: {
            agentCode: (row) => row.agentCode,
            fullName: (row) => row.fullName,
            scheme: (row) => row.scheme ?? '',
            competencyLevel: (row) => row.competencyLevel ?? '',
            formTrack: (row) => row.formTrack ?? '',
            status: (row) => row.status,
            assignedAt: (row) => row.assignedAt ?? '',
          },
          predicate: (row) =>
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.competencyLevel ||
              row.competencyLevel === args.competencyLevel) &&
            (!args.status || row.status === args.status),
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
        const detail = getCompanyPicDb().schemeAssignment.details[id]
        return detail
          ? { data: structuredClone(detail) }
          : mockError(404, 'notFound', 'Scheme assignment not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'CompanyPicSchemeAssignment', id },
      ],
    }),

    updateSchemeAssignment: builder.mutation<
      SchemeAssignmentDetail,
      UpdateSchemeAssignmentArgs
    >({
      queryFn: async ({
        id,
        scheme,
        competencyLevel,
        formTrack,
        uniqueCodes,
      }) => {
        await mockDelay()
        const db = getCompanyPicDb()
        const detail = db.schemeAssignment.details[id]
        const row = db.schemeAssignment.list.find((item) => item.id === id)

        if (!detail || !row) {
          return mockError(404, 'notFound', 'Scheme assignment not found.')
        }

        const now = new Date().toISOString()

        detail.newScheme = scheme
        detail.newCompetencyLevel = competencyLevel
        detail.newFormTrack = formTrack
        detail.newUniqueCodes = uniqueCodes
        detail.status = 'ASSIGNED'
        detail.submittedAt = now

        row.scheme = scheme
        row.competencyLevel = competencyLevel
        row.formTrack = formTrack
        row.uniqueCode = uniqueCodes[0] ?? null
        row.status = 'ASSIGNED'
        row.assignedAt = now

        return { data: structuredClone(detail) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'CompanyPicSchemeAssignment', id },
        { type: 'CompanyPicSchemeAssignment', id: 'LIST' },
      ],
    }),

    // ── Deposit Management (Module 4) ────────────────────────────────────────

    getDeposits: builder.query<ListResponse<DepositListItem>, DepositQueryArgs>(
      {
        queryFn: async (args) => {
          await mockDelay()
          const { list } = getCompanyPicDb().deposits

          const data = runListQuery(list, args, {
            searchFields: (row) => [row.batchNumber, row.submittedBy],
            sorters: {
              batchNumber: (row) => row.batchNumber,
              submittedDate: (row) => row.submittedDate,
              amount: (row) => row.amount,
              status: (row) => row.status,
            },
            predicate: (row) =>
              (!args.status || row.status === args.status) &&
              (!args.submittedFrom ||
                row.submittedDate.slice(0, 10) >= args.submittedFrom) &&
              (!args.submittedTo ||
                row.submittedDate.slice(0, 10) <= args.submittedTo),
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
        const detail = getCompanyPicDb().deposits.details[id]
        return detail
          ? { data: structuredClone(detail) }
          : mockError(404, 'notFound', 'Deposit not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'CompanyPicDeposit', id },
      ],
    }),

    // ── Candidate Enrollment (Module 8) ─────────────────────────────────────

    getEnrollments: builder.query<
      ListResponse<EnrollmentListItem>,
      EnrollmentQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const { list } = getCompanyPicDb().enrollments

        const data = runListQuery(list, args, {
          searchFields: (row) => [row.candidateName, row.agentCode],
          sorters: {
            candidateName: (row) => row.candidateName,
            agentCode: (row) => row.agentCode,
            scheme: (row) => row.scheme,
            competencyLevel: (row) => row.competencyLevel,
            formTrack: (row) => row.formTrack,
            enrollmentDate: (row) => row.enrollmentDate,
            status: (row) => row.status,
          },
          predicate: (row) =>
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.competencyLevel ||
              row.competencyLevel === args.competencyLevel) &&
            (!args.status || row.status === args.status) &&
            (!args.enrollmentFrom ||
              row.enrollmentDate.slice(0, 10) >= args.enrollmentFrom) &&
            (!args.enrollmentTo ||
              row.enrollmentDate.slice(0, 10) <= args.enrollmentTo),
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
        const detail = getCompanyPicDb().enrollments.details[id]
        return detail
          ? { data: structuredClone(detail) }
          : mockError(404, 'notFound', 'Enrollment not found.')
      },
      providesTags: (_result, _error, id) => [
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
  useUpdateSchemeAssignmentMutation,
  useGetDepositsQuery,
  useGetDepositQuery,
  useGetEnrollmentsQuery,
  useGetEnrollmentQuery,
} = companyPicApi

export default companyPicApi
