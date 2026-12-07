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
import { getCompanyPicDashboard } from '@project/Mocks/CompanyPic/dashboardDb'
import { getDepositsDb } from '@project/Mocks/CompanyPic/depositsDb'
import { getEnrollmentsDb } from '@project/Mocks/CompanyPic/enrollmentsDb'
import { getSchemeAssignmentDb } from '@project/Mocks/CompanyPic/schemeAssignmentDb'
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
          detail.uniqueCode = `UC-${scheme}-${String(detail.sequenceNumber).padStart(4, '0')}-${String(100 + ((detail.sequenceNumber * 37) % 900))}`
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

    getSchemeAssignments: builder.query<
      ListResponse<SchemeAssignmentItem>,
      SchemeAssignmentQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const { list } = getSchemeAssignmentDb()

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
        const detail = getSchemeAssignmentDb().details[id]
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
        const db = getSchemeAssignmentDb()
        const detail = db.details[id]
        const row = db.list.find((item) => item.id === id)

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
          const { list } = getDepositsDb()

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
        const detail = getDepositsDb().details[id]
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
        const { list } = getEnrollmentsDb()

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
        const detail = getEnrollmentsDb().details[id]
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
