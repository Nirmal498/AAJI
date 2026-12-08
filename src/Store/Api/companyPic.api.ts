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
  SchemeAssignmentFormsArgs,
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

/** Letters, digits and hyphens, 5 to 30 characters (Admin codes look like UC-JK3-0001-138). */
const UNIQUE_CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{4,29}$/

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
  useGetSchemeAssignmentFormsQuery,
  useUpdateSchemeAssignmentMutation,
  useGetDepositsQuery,
  useGetDepositQuery,
  useGetEnrollmentsQuery,
  useGetEnrollmentQuery,
} = companyPicApi

export default companyPicApi
