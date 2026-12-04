import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { getAgentApprovalsDb } from '@project/Mocks/AajiAdmin/agentApprovalsDb'
import dashboardJson from '@project/Mocks/AajiAdmin/dashboard.summary.response.json'
import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import { selectUserDisplayName } from '@project/Store/Feature'
import type { RootState } from '@project/Store/store'
import type {
  AgentApprovalDetail,
  AgentApprovalListItem,
  AgentApprovalsQueryArgs,
  ApprovalHistoryItem,
  DashboardSummary,
  DecideAgentApprovalArgs,
  DetailResponse,
  ListResponse,
  UpdatePaymentStatusArgs,
} from '@project/Types/Features/admin'

// ─── Tags ─────────────────────────────────────────────────────────────────────

export type AdminApiTagType =
  'AgentApproval' | 'AgentApprovalHistory' | 'Dashboard'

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
            paymentStatus: (row) => row.paymentStatus,
            submittedAt: (row) => row.submittedAt,
          },
          predicate: (row) =>
            (!args.adminApproval ||
              row.adminApproval.status === args.adminApproval) &&
            (!args.picApproval ||
              row.picApproval.status === args.picApproval) &&
            (!args.paymentStatus || row.paymentStatus === args.paymentStatus) &&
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

    updatePaymentStatus: builder.mutation<
      AgentApprovalDetail,
      UpdatePaymentStatusArgs
    >({
      queryFn: async ({ id, paymentStatus }, api) => {
        await mockDelay()
        const db = getAgentApprovalsDb()
        const detail = db.details[id]
        const row = db.list.find((item) => item.id === id)
        if (!detail || !row) {
          return mockError(404, 'notFound', 'Agent registration not found.')
        }

        // SOW Module 3: payment status can only change after an approval decision.
        if (detail.adminApproval.status !== 'APPROVED') {
          return mockError(
            409,
            'paymentNotAllowed',
            'Payment status can be updated only after approval.'
          )
        }
        if (detail.paymentStatus === paymentStatus) {
          return { data: structuredClone(detail) }
        }

        const from = detail.paymentStatus
        detail.paymentStatus = paymentStatus
        row.paymentStatus = paymentStatus

        db.history[id] = [
          {
            id: `${id}-h${String(Date.now())}`,
            date: new Date().toISOString(),
            action: 'PAYMENT_UPDATED',
            performedBy: performerName(api.getState()),
            role: 'ADMIN',
            fromStatus: from,
            toStatus: paymentStatus,
            comment: null,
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
  }),
})

export const {
  useGetDashboardSummaryQuery,
  useGetAgentApprovalsQuery,
  useGetAgentApprovalQuery,
  useGetAgentApprovalHistoryQuery,
  useDecideAgentApprovalMutation,
  useUpdatePaymentStatusMutation,
} = adminApi

export default adminApi
