import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { getAgentApprovalsDb } from '@project/Mocks/AajiAdmin/agentApprovalsDb'
import dashboardJson from '@project/Mocks/AajiAdmin/dashboard.summary.response.json'
import {
  getEligibilityDb,
  openEligibilityCase,
} from '@project/Mocks/AajiAdmin/eligibilityDb'
import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import {
  getReportCatalogItems,
  getReportRows,
} from '@project/Mocks/AajiAdmin/reports'
import {
  canHold,
  getMissingPrerequisites,
  isOpen,
} from '@project/Pages/Admin/Eligibility/eligibilityRules'
import { getReportDefinition } from '@project/Pages/Admin/Reports/reportConfig'
import { selectUserDisplayName } from '@project/Store/Feature'
import type { RootState } from '@project/Store/store'
import type {
  AgentApprovalDetail,
  AgentApprovalListItem,
  AgentApprovalsQueryArgs,
  ApprovalHistoryItem,
  DashboardSummary,
  DecideAgentApprovalArgs,
  DecideEligibilityArgs,
  DetailResponse,
  EligibilityDetail,
  EligibilityHistoryItem,
  EligibilityListItem,
  EligibilityQueryArgs,
  ListResponse,
  ReportCatalogItem,
  ReportQueryArgs,
  ReportRow,
} from '@project/Types/Features/admin'

// ─── Tags ─────────────────────────────────────────────────────────────────────

export type AdminApiTagType =
  | 'AgentApproval'
  | 'AgentApprovalHistory'
  | 'Dashboard'
  | 'Eligibility'
  | 'EligibilityHistory'
  | 'Report'

// ─── Replacement plan ─────────────────────────────────────────────────────────
//
// Every endpoint below uses `queryFn` over static JSON. When the real API is
// ready, change ONE endpoint at a time from `queryFn` to:
//
//   query: (args) => ({ url: '/admin/agent-approvals', params: args })
//
// and point `baseQuery` at the platform API with the bearer token.
// Components, hooks, tags and response shapes stay the same.

const baseQuery = fetchBaseQuery({ baseUrl: '' })

const performerName = (state: unknown): string =>
  selectUserDisplayName(state as RootState) || 'AAJI Admin'

const adminApi = createApi({
  reducerPath: 'adminApi',
  baseQuery,
  tagTypes: [
    'AgentApproval',
    'AgentApprovalHistory',
    'Dashboard',
    'Eligibility',
    'EligibilityHistory',
    'Report',
  ] satisfies AdminApiTagType[],
  keepUnusedDataFor: 60,

  endpoints: (builder) => ({
    // ── Dashboard (Module 17) ────────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    getDashboardSummary: builder.query<DashboardSummary, void>({
      queryFn: async () => {
        await mockDelay()
        return {
          data: structuredClone(
            (dashboardJson as unknown as DetailResponse<DashboardSummary>).data
          ),
        }
      },
      providesTags: [{ type: 'Dashboard', id: 'SUMMARY' }],
    }),

    // ── Agent approvals (Module 3) ───────────────────────────────────────────

    getAgentApprovals: builder.query<
      ListResponse<AgentApprovalListItem>,
      AgentApprovalsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const { list } = getAgentApprovalsDb()

        const data = runListQuery(list, args, {
          searchFields: (row) => [
            row.fullName,
            row.agentCode,
            row.nik,
            row.companyName,
          ],
          sorters: {
            sequenceNumber: (row) => row.sequenceNumber,
            fullName: (row) => row.fullName,
            agentCode: (row) => row.agentCode,
            nik: (row) => row.nik,
            companyName: (row) => row.companyName,
            officeCity: (row) => row.officeCity,
            position: (row) => row.position,
            productType: (row) => row.productType,
            classification: (row) => row.classification,
            scheme: (row) => row.scheme,
            picApproval: (row) => row.picApproval.status,
            adminApproval: (row) => row.adminApproval.status,
            submittedAt: (row) => row.submittedAt,
          },
          predicate: (row) =>
            (!args.adminApproval ||
              row.adminApproval.status === args.adminApproval) &&
            (!args.companyId || row.companyId === args.companyId) &&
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
        // RTK Query freezes cached data, so never hand out the db's own objects
        return { data: structuredClone(data) }
      },
      providesTags: (result) => [
        { type: 'AgentApproval', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'AgentApproval' as const,
          id,
        })),
      ],
    }),

    getAgentApproval: builder.query<AgentApprovalDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const detail = getAgentApprovalsDb().details[id]
        return detail
          ? { data: structuredClone(detail) }
          : mockError(404, 'notFound', 'Agent registration not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'AgentApproval', id }],
    }),

    getAgentApprovalHistory: builder.query<ApprovalHistoryItem[], string>({
      queryFn: async (id) => {
        await mockDelay()
        const history = getAgentApprovalsDb().history[id]
        return history
          ? { data: structuredClone(history) }
          : mockError(404, 'notFound', 'Agent registration not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'AgentApprovalHistory', id },
      ],
    }),

    decideAgentApproval: builder.mutation<
      AgentApprovalDetail,
      DecideAgentApprovalArgs
    >({
      queryFn: async ({ id, decision, comment }, api) => {
        await mockDelay()
        const db = getAgentApprovalsDb()
        const detail = db.details[id]
        const row = db.list.find((item) => item.id === id)
        if (!detail || !row) {
          return mockError(404, 'notFound', 'Agent registration not found.')
        }

        // SOW Module 3: only PIC-approved registrations reach the AAJI Admin.
        if (detail.picApproval.status !== 'APPROVED') {
          return mockError(
            409,
            'picNotApproved',
            'The Company PIC has not approved this agent.'
          )
        }
        if (detail.adminApproval.status !== 'PENDING') {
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

        detail.adminApproval = {
          status: decision,
          decidedBy: by,
          decidedAt: now,
          comment: trimmed || null,
        }
        row.adminApproval = { status: decision }
        // SOW Module 3 → 5 → 6: approved agents wait for the Finance fee
        // deduction, then for the eligibility decision
        if (decision === 'APPROVED') openEligibilityCase(detail)

        db.history[id] = [
          {
            id: `${id}-h${String(Date.now())}`,
            date: now,
            action: `ADMIN_${decision}`,
            performedBy: by,
            role: 'ADMIN',
            fromStatus: 'PENDING',
            toStatus: decision,
            comment: trimmed || null,
          },
          ...(db.history[id] ?? []),
        ]

        return { data: structuredClone(detail) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'AgentApproval', id },
        { type: 'AgentApproval', id: 'LIST' },
        { type: 'AgentApprovalHistory', id },
      ],
    }),

    // ── Eligibility (Module 6) ───────────────────────────────────────────────

    getEligibilityCases: builder.query<
      ListResponse<EligibilityListItem>,
      EligibilityQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const { list } = getEligibilityDb()

        const data = runListQuery(list, args, {
          searchFields: (row) => [
            row.fullName,
            row.agentCode,
            row.nik,
            row.companyName,
          ],
          sorters: {
            sequenceNumber: (row) => row.sequenceNumber,
            fullName: (row) => row.fullName,
            agentCode: (row) => row.agentCode,
            nik: (row) => row.nik,
            companyName: (row) => row.companyName,
            scheme: (row) => row.scheme,
            picApproval: (row) => row.picApproval.status,
            adminApproval: (row) => row.adminApproval.status,
            financialVerificationStatus: (row) =>
              row.financialVerificationStatus,
            eligibilityStatus: (row) => row.eligibilityStatus,
          },
          predicate: (row) =>
            (!args.eligibilityStatus ||
              row.eligibilityStatus === args.eligibilityStatus) &&
            (!args.financialVerificationStatus ||
              row.financialVerificationStatus ===
                args.financialVerificationStatus) &&
            (!args.companyId || row.companyId === args.companyId) &&
            (!args.scheme || row.scheme === args.scheme) &&
            (!args.classification ||
              row.classification === args.classification),
        })
        return { data: structuredClone(data) }
      },
      providesTags: (result) => [
        { type: 'Eligibility', id: 'LIST' },
        ...(result?.data ?? []).map(({ id }) => ({
          type: 'Eligibility' as const,
          id,
        })),
      ],
    }),

    getEligibilityCase: builder.query<EligibilityDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const detail = getEligibilityDb().details[id]
        return detail
          ? { data: structuredClone(detail) }
          : mockError(404, 'eligibilityNotFound', 'Eligibility case not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'Eligibility', id }],
    }),

    getEligibilityHistory: builder.query<EligibilityHistoryItem[], string>({
      queryFn: async (id) => {
        await mockDelay()
        const history = getEligibilityDb().history[id]
        return history
          ? { data: structuredClone(history) }
          : mockError(404, 'eligibilityNotFound', 'Eligibility case not found.')
      },
      providesTags: (_result, _error, id) => [
        { type: 'EligibilityHistory', id },
      ],
    }),

    decideEligibility: builder.mutation<
      EligibilityDetail,
      DecideEligibilityArgs
    >({
      queryFn: async ({ id, decision, comment }, api) => {
        await mockDelay()
        const db = getEligibilityDb()
        const detail = db.details[id]
        const row = db.list.find((item) => item.id === id)
        if (!detail || !row) {
          return mockError(
            404,
            'eligibilityNotFound',
            'Eligibility case not found.'
          )
        }
        if (!isOpen(detail)) {
          return mockError(
            409,
            'eligibilityAlreadyDecided',
            'A final eligibility decision has already been recorded.'
          )
        }
        if (decision === 'ON_HOLD' && !canHold(detail)) {
          return mockError(
            409,
            'eligibilityAlreadyOnHold',
            'This case is already on hold.'
          )
        }
        // SOW Module 6: only fully prepared agents can be marked eligible.
        if (
          decision === 'ELIGIBLE' &&
          getMissingPrerequisites(detail).length > 0
        ) {
          return mockError(
            409,
            'prerequisitesIncomplete',
            'Required approvals or financial verification are incomplete.'
          )
        }
        const trimmed = comment?.trim() ?? ''
        if (decision !== 'ELIGIBLE' && !trimmed) {
          return mockError(400, 'commentRequired', 'A comment is required.')
        }

        const by = performerName(api.getState())
        const now = new Date().toISOString()
        const from = detail.eligibilityStatus

        detail.eligibilityStatus = decision
        detail.eligibilityDecision = {
          decidedBy: by,
          decidedAt: now,
          comment: trimmed || null,
        }
        row.eligibilityStatus = decision

        const action = {
          ELIGIBLE: 'ELIGIBILITY_CONFIRMED',
          ON_HOLD: 'ELIGIBILITY_HELD',
          REJECTED: 'ELIGIBILITY_REJECTED',
        } as const
        db.history[id] = [
          {
            id: `${id}-e${String(Date.now())}`,
            date: now,
            action: action[decision],
            performedBy: by,
            fromStatus: from,
            toStatus: decision,
            comment: trimmed || null,
          },
          ...(db.history[id] ?? []),
        ]

        return { data: structuredClone(detail) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Eligibility', id },
        { type: 'Eligibility', id: 'LIST' },
        { type: 'EligibilityHistory', id },
      ],
    }),
    // ── Reports (Module 17) ──────────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    getReportCatalog: builder.query<ReportCatalogItem[], void>({
      queryFn: async () => {
        await mockDelay()
        return { data: structuredClone(getReportCatalogItems()) }
      },
      providesTags: [{ type: 'Report', id: 'CATALOG' }],
    }),

    getReport: builder.query<ListResponse<ReportRow>, ReportQueryArgs>({
      queryFn: async (args) => {
        await mockDelay()
        const definition = getReportDefinition(args.report)
        if (!definition) {
          return mockError(404, 'reportNotFound', 'Report not found.')
        }
        const rows = getReportRows(args.report)
        const { dateField } = definition

        const data = runListQuery(rows, args, {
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
        return { data: structuredClone(data) }
      },
      providesTags: (_result, _error, { report }) => [
        { type: 'Report', id: report },
      ],
    }),
  }),
})

export const {
  useGetDashboardSummaryQuery,
  useGetAgentApprovalsQuery,
  useGetAgentApprovalQuery,
  useGetAgentApprovalHistoryQuery,
  useDecideAgentApprovalMutation,
  useGetEligibilityCasesQuery,
  useGetEligibilityCaseQuery,
  useGetEligibilityHistoryQuery,
  useDecideEligibilityMutation,
  useGetReportCatalogQuery,
  useGetReportQuery,
} = adminApi

export default adminApi
