import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import { todayIso } from '@project/Mocks/CompanyPic/companyPicDeposits'
import { getFinanceDb } from '@project/Mocks/Finance/financeDb'
import {
  allDeposits,
  decideDeposit,
  type FinanceMockError,
  findDeposit,
  toDepositListItem,
} from '@project/Mocks/Finance/financeDeposits'
import {
  addInvoiceHistory,
  digitsOnly,
  NPWP_PATTERN,
  TAX_INVOICE_PATTERN,
  toInvoiceDetail,
  toInvoiceListItem,
} from '@project/Mocks/Finance/financeInvoices'
import {
  createDeduction,
  getCompanyAccount,
  getCompanyAccountDetail,
  listCompanyAccounts,
} from '@project/Mocks/Finance/financeLedger'
import { selectUserDisplayName } from '@project/Store/Feature'
import type { RootState } from '@project/Store/store'
import type {
  CaptureTaxInvoiceArgs,
  CompanyAccount,
  CompanyAccountDetail,
  CreateDeductionArgs,
  DecideDepositTransactionArgs,
  DeductionDetail,
  DeductionListItem,
  DeductionQueryArgs,
  DepositTransactionDetail,
  DepositTransactionListItem,
  DepositTransactionQueryArgs,
  FinanceActivity,
  FinanceDashboardSummary,
  InvoiceDetail,
  InvoiceListItem,
  InvoiceQueryArgs,
  ListResponse,
  UpdateInvoiceArgs,
} from '@project/Types/Features/finance'

// ─── Tags ─────────────────────────────────────────────────────────────────────

export type FinanceApiTagType =
  'Deposit' | 'Account' | 'Deduction' | 'Invoice' | 'Dashboard'

// ─── Replacement plan ─────────────────────────────────────────────────────────
//
// Every endpoint below uses `queryFn` over the in-memory mock store. When the
// real API is ready, change ONE endpoint at a time from `queryFn` to:
//
//   query: (args) => ({ url: '/finance/deposits', params: args })
//
// and point `baseQuery` at the platform API with the bearer token.
// Components, hooks, tags and response shapes stay the same.

const baseQuery = fetchBaseQuery({ baseUrl: '' })

const performerName = (state: unknown): string =>
  selectUserDisplayName(state as RootState) || 'AAJI Finance'

const toMockError = ({ status, code, message }: FinanceMockError) =>
  mockError(status, code, message)

const MAX_NOTES_LENGTH = 500
const MAX_NAME_LENGTH = 150
const MAX_ADDRESS_LENGTH = 300

const toDeductionListItem = ({
  candidates: _candidates,
  balanceBefore: _before,
  balanceAfter: _after,
  remark: _remark,
  ...item
}: DeductionDetail): DeductionListItem => item

/** Every write that changes balances refreshes these. */
const LEDGER_TAGS = [
  { type: 'Deposit' as const, id: 'LIST' },
  { type: 'Account' as const, id: 'LIST' },
  { type: 'Deduction' as const, id: 'LIST' },
  { type: 'Invoice' as const, id: 'LIST' },
  { type: 'Dashboard' as const, id: 'SUMMARY' },
]

/** Finds an invoice or returns the 404 to send back. */
const invoiceOr404 = (id: string) => {
  const record = getFinanceDb().invoices.find((item) => item.id === id)
  return record
    ? { record }
    : { error: mockError(404, 'invoiceNotFound', 'Invoice not found.') }
}

const buildActivity = (): FinanceActivity[] => {
  const items: FinanceActivity[] = []
  for (const ref of allDeposits()) {
    const row = toDepositListItem(ref)
    for (const entry of ref.record.history) {
      items.push({
        id: entry.id,
        type:
          entry.action === 'APPROVED'
            ? 'DEPOSIT_APPROVED'
            : entry.action === 'RETURNED'
              ? 'DEPOSIT_RETURNED'
              : 'DEPOSIT_SUBMITTED',
        date: entry.date,
        actor: entry.performedBy,
        companyName: row.companyName,
        reference: row.bankReference,
        amount: row.amount,
      })
    }
  }
  const db = getFinanceDb()
  for (const deduction of db.deductions) {
    items.push({
      id: `act-${deduction.id}`,
      type: 'FEE_DEDUCTED',
      date: deduction.processedAt,
      actor: deduction.processedBy,
      companyName: deduction.companyName,
      reference: deduction.deductionNumber,
      amount: deduction.amount,
    })
  }
  for (const invoice of db.invoices) {
    for (const entry of invoice.history) {
      if (entry.action !== 'ISSUED' && entry.action !== 'SENT_TO_PIC') continue
      items.push({
        id: entry.id,
        type: entry.action === 'ISSUED' ? 'INVOICE_ISSUED' : 'INVOICE_SENT',
        date: entry.date,
        actor: entry.performedBy,
        companyName: invoice.companyName,
        reference: invoice.invoiceNumber,
        amount: invoice.totalAmount,
      })
    }
  }
  return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10)
}

const financeApi = createApi({
  reducerPath: 'financeApi',
  baseQuery,
  tagTypes: [
    'Deposit',
    'Account',
    'Deduction',
    'Invoice',
    'Dashboard',
  ] satisfies FinanceApiTagType[],
  keepUnusedDataFor: 60,
  // Finance reads records other roles change (top-ups, approvals), so every
  // screen reads fresh data when it opens
  refetchOnMountOrArgChange: true,

  endpoints: (builder) => ({
    // ── Dashboard ─────────────────────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
    getFinanceDashboardSummary: builder.query<FinanceDashboardSummary, void>({
      queryFn: async () => {
        await mockDelay()
        const deposits = allDeposits().map(toDepositListItem)
        const pending = deposits.filter((item) => item.status === 'PENDING')
        const accounts = listCompanyAccounts()
        const { invoices } = getFinanceDb()
        return {
          data: {
            asOf: new Date().toISOString(),
            pendingDeposits: pending.length,
            pendingDepositAmount: pending.reduce(
              (sum, item) => sum + item.amount,
              0
            ),
            returnedDeposits: deposits.filter(
              (item) => item.status === 'RETURNED'
            ).length,
            candidatesAwaitingDeduction: accounts.reduce(
              (sum, item) => sum + item.candidatesDue,
              0
            ),
            companiesWithShortfall: accounts.filter((item) => item.shortfall)
              .length,
            draftInvoices: invoices.filter((item) => item.status === 'DRAFT')
              .length,
            awaitingTaxInvoice: invoices.filter(
              (item) => item.status === 'ISSUED' && !item.taxInvoiceNumber
            ).length,
            awaitingSend: invoices.filter(
              (item) => item.status === 'ISSUED' && item.taxInvoiceNumber
            ).length,
            totalApprovedDeposits: accounts.reduce(
              (sum, item) => sum + item.approvedTopUps,
              0
            ),
            totalDeducted: accounts.reduce(
              (sum, item) => sum + item.deducted,
              0
            ),
            recentActivity: buildActivity(),
          },
        }
      },
      providesTags: [{ type: 'Dashboard', id: 'SUMMARY' }],
    }),

    // ── Deposit verification ──────────────────────────────────────────────────

    getDepositTransactions: builder.query<
      ListResponse<DepositTransactionListItem>,
      DepositTransactionQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const rows = allDeposits().map(toDepositListItem)
        const data = runListQuery(rows, args, {
          searchFields: (row) => [
            row.bankReference,
            row.companyName,
            row.submittedBy,
          ],
          sorters: {
            submittedAt: (row) => row.submittedAt,
            transferDate: (row) => row.transferDate,
            companyName: (row) => row.companyName,
            amount: (row) => row.amount,
            status: (row) => row.status,
          },
          predicate: (row) =>
            (!args.status || row.status === args.status) &&
            (!args.companyId || row.companyId === args.companyId) &&
            (!args.submittedFrom ||
              row.submittedAt.slice(0, 10) >= args.submittedFrom) &&
            (!args.submittedTo ||
              row.submittedAt.slice(0, 10) <= args.submittedTo),
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'Deposit', id: 'LIST' }],
    }),

    getDepositTransaction: builder.query<DepositTransactionDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const ref = findDeposit(id)
        if (!ref) {
          return mockError(
            404,
            'depositNotFound',
            'Deposit transaction not found.'
          )
        }
        const account = getCompanyAccount(ref.companyId)
        return {
          data: structuredClone({
            ...toDepositListItem(ref),
            proof: ref.record.proof,
            account: {
              balance: account.balance,
              candidatesDue: account.candidatesDue,
              feesDue: account.feesDue,
            },
            history: ref.record.history,
          }),
        }
      },
      providesTags: (_result, _error, id) => [{ type: 'Deposit', id }],
    }),

    decideDepositTransaction: builder.mutation<
      DepositTransactionListItem,
      DecideDepositTransactionArgs
    >({
      queryFn: async ({ id, decision, comment }, api) => {
        await mockDelay()
        const result = decideDeposit(
          id,
          decision,
          comment,
          performerName(api.getState()),
          new Date().toISOString()
        )
        return 'error' in result
          ? toMockError(result.error)
          : { data: structuredClone(toDepositListItem(result.ref)) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Deposit', id },
        ...LEDGER_TAGS,
      ],
    }),

    // ── Company accounts and fee deductions ──────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
    getCompanyAccounts: builder.query<CompanyAccount[], void>({
      queryFn: async () => {
        await mockDelay()
        return { data: structuredClone(listCompanyAccounts()) }
      },
      providesTags: [{ type: 'Account', id: 'LIST' }],
    }),

    getCompanyAccount: builder.query<CompanyAccountDetail, string>({
      queryFn: async (companyId) => {
        await mockDelay()
        return { data: structuredClone(getCompanyAccountDetail(companyId)) }
      },
      providesTags: (_result, _error, id) => [
        { type: 'Account', id },
        { type: 'Account', id: 'LIST' },
      ],
    }),

    getDeductions: builder.query<
      ListResponse<DeductionListItem>,
      DeductionQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const rows = getFinanceDb().deductions.map(toDeductionListItem)
        const data = runListQuery(rows, args, {
          searchFields: (row) => [
            row.deductionNumber,
            row.invoiceNumber,
            row.companyName,
          ],
          sorters: {
            deductionNumber: (row) => row.deductionNumber,
            processedAt: (row) => row.processedAt,
            companyName: (row) => row.companyName,
            candidateCount: (row) => row.candidateCount,
            amount: (row) => row.amount,
          },
          predicate: (row) =>
            !args.companyId || row.companyId === args.companyId,
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'Deduction', id: 'LIST' }],
    }),

    getDeduction: builder.query<DeductionDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const record = getFinanceDb().deductions.find((item) => item.id === id)
        return record
          ? { data: structuredClone(record) }
          : mockError(404, 'deductionNotFound', 'Deduction not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'Deduction', id }],
    }),

    createDeduction: builder.mutation<DeductionDetail, CreateDeductionArgs>({
      queryFn: async (args, api) => {
        await mockDelay()
        const result = createDeduction(
          args,
          performerName(api.getState()),
          new Date().toISOString()
        )
        return 'error' in result
          ? toMockError(result.error)
          : { data: structuredClone(result.deduction) }
      },
      invalidatesTags: (_result, _error, { companyId }) => [
        { type: 'Account', id: companyId },
        ...LEDGER_TAGS,
      ],
    }),

    // ── Invoices ──────────────────────────────────────────────────────────────

    getInvoices: builder.query<ListResponse<InvoiceListItem>, InvoiceQueryArgs>(
      {
        queryFn: async (args) => {
          await mockDelay()
          const rows = getFinanceDb().invoices.map(toInvoiceListItem)
          const data = runListQuery(rows, args, {
            searchFields: (row) => [
              row.invoiceNumber,
              row.deductionNumber,
              row.companyName,
              row.taxInvoiceNumber,
            ],
            sorters: {
              invoiceNumber: (row) => row.invoiceNumber,
              createdAt: (row) => row.createdAt,
              companyName: (row) => row.companyName,
              totalAmount: (row) => row.totalAmount,
              status: (row) => row.status,
            },
            predicate: (row) =>
              (!args.status || row.status === args.status) &&
              (!args.cortaxStatus || row.cortaxStatus === args.cortaxStatus) &&
              (!args.companyId || row.companyId === args.companyId),
          })
          return { data: structuredClone(data) }
        },
        providesTags: [{ type: 'Invoice', id: 'LIST' }],
      }
    ),

    getInvoice: builder.query<InvoiceDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const found = invoiceOr404(id)
        return 'error' in found
          ? found.error
          : { data: toInvoiceDetail(found.record) }
      },
      providesTags: (_result, _error, id) => [{ type: 'Invoice', id }],
    }),

    /** "Maintain invoice information": billing details of a draft. */
    updateInvoice: builder.mutation<InvoiceDetail, UpdateInvoiceArgs>({
      queryFn: async ({ id, billTo, notes }, api) => {
        await mockDelay()
        const found = invoiceOr404(id)
        if ('error' in found) return found.error
        const { record } = found
        if (record.status !== 'DRAFT') {
          return mockError(
            409,
            'invoiceNotDraft',
            'Only draft invoices can be edited.'
          )
        }
        const name = billTo.name.trim()
        const npwp = digitsOnly(billTo.npwp)
        const address = billTo.address.trim()
        const trimmedNotes = notes?.trim() ?? ''
        if (!name || name.length > MAX_NAME_LENGTH) {
          return mockError(400, 'billToNameInvalid', 'Enter the billing name.')
        }
        if (!NPWP_PATTERN.test(npwp)) {
          return mockError(400, 'npwpInvalid', 'Enter a valid NPWP.')
        }
        if (!address || address.length > MAX_ADDRESS_LENGTH) {
          return mockError(
            400,
            'billToAddressInvalid',
            'Enter the billing address.'
          )
        }
        if (trimmedNotes.length > MAX_NOTES_LENGTH) {
          return mockError(400, 'notesTooLong', 'The notes are too long.')
        }
        record.billTo = { name, npwp, address }
        record.notes = trimmedNotes || null
        addInvoiceHistory(
          record,
          'UPDATED',
          performerName(api.getState()),
          new Date().toISOString()
        )
        return { data: toInvoiceDetail(record) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Invoice', id },
        { type: 'Invoice', id: 'LIST' },
      ],
    }),

    /** "Process invoice": DRAFT → ISSUED. */
    issueInvoice: builder.mutation<InvoiceDetail, string>({
      queryFn: async (id, api) => {
        await mockDelay()
        const found = invoiceOr404(id)
        if ('error' in found) return found.error
        const { record } = found
        if (record.status !== 'DRAFT') {
          return mockError(
            409,
            'invoiceAlreadyIssued',
            'The invoice has already been issued.'
          )
        }
        if (!NPWP_PATTERN.test(record.billTo.npwp)) {
          return mockError(
            409,
            'npwpMissing',
            'Add the company NPWP before issuing the invoice.'
          )
        }
        const now = new Date().toISOString()
        record.status = 'ISSUED'
        record.issuedAt = now
        addInvoiceHistory(record, 'ISSUED', performerName(api.getState()), now)
        return { data: toInvoiceDetail(record) }
      },
      invalidatesTags: (_result, _error, id) => [
        { type: 'Invoice', id },
        { type: 'Invoice', id: 'LIST' },
        { type: 'Dashboard', id: 'SUMMARY' },
      ],
    }),

    captureTaxInvoice: builder.mutation<InvoiceDetail, CaptureTaxInvoiceArgs>({
      queryFn: async ({ id, taxInvoiceNumber, taxInvoiceDate }, api) => {
        await mockDelay()
        const found = invoiceOr404(id)
        if ('error' in found) return found.error
        const { record } = found
        if (record.status !== 'ISSUED') {
          return mockError(
            409,
            'invoiceNotIssued',
            'Issue the invoice before recording tax invoice information.'
          )
        }
        const number = digitsOnly(taxInvoiceNumber)
        if (!TAX_INVOICE_PATTERN.test(number)) {
          return mockError(
            400,
            'taxInvoiceNumberInvalid',
            'Enter a valid tax invoice number.'
          )
        }
        const duplicate = getFinanceDb().invoices.some(
          (item) => item.id !== id && item.taxInvoiceNumber === number
        )
        if (duplicate) {
          return mockError(
            409,
            'taxInvoiceNumberUsed',
            'This tax invoice number is already recorded on another invoice.'
          )
        }
        const issuedDay = (record.issuedAt ?? record.createdAt).slice(0, 10)
        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(taxInvoiceDate) ||
          taxInvoiceDate < issuedDay ||
          taxInvoiceDate > todayIso()
        ) {
          return mockError(
            400,
            'taxInvoiceDateInvalid',
            'The tax invoice date must be between the issue date and today.'
          )
        }
        record.taxInvoiceNumber = number
        record.taxInvoiceDate = taxInvoiceDate
        addInvoiceHistory(
          record,
          'TAX_INVOICE_CAPTURED',
          performerName(api.getState()),
          new Date().toISOString(),
          number
        )
        return { data: toInvoiceDetail(record) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Invoice', id },
        { type: 'Invoice', id: 'LIST' },
        { type: 'Dashboard', id: 'SUMMARY' },
      ],
    }),

    /**
     * [Placeholder] CORTAX processing. The SOW makes it subject to the
     * interface being confirmed, so the mock only records a reference.
     */
    submitInvoiceToCortax: builder.mutation<InvoiceDetail, string>({
      queryFn: async (id, api) => {
        await mockDelay()
        const found = invoiceOr404(id)
        if ('error' in found) return found.error
        const { record } = found
        if (record.status === 'DRAFT' || !record.taxInvoiceNumber) {
          return mockError(
            409,
            'cortaxNotReady',
            'Issue the invoice and record the tax invoice number first.'
          )
        }
        if (record.cortaxStatus !== 'NOT_SUBMITTED') {
          return mockError(
            409,
            'cortaxAlreadySubmitted',
            'The invoice has already been sent to CORTAX.'
          )
        }
        const now = new Date().toISOString()
        record.cortaxStatus = 'SUBMITTED'
        record.cortaxSubmittedAt = now
        record.cortaxReference = `CTX-2026-${record.taxInvoiceNumber.slice(-6)}`
        addInvoiceHistory(
          record,
          'CORTAX_SUBMITTED',
          performerName(api.getState()),
          now,
          record.cortaxReference
        )
        return { data: toInvoiceDetail(record) }
      },
      invalidatesTags: (_result, _error, id) => [
        { type: 'Invoice', id },
        { type: 'Invoice', id: 'LIST' },
      ],
    }),

    /** [Placeholder] Reads the CORTAX status; the mock always confirms. */
    refreshCortaxStatus: builder.mutation<InvoiceDetail, string>({
      queryFn: async (id) => {
        await mockDelay()
        const found = invoiceOr404(id)
        if ('error' in found) return found.error
        const { record } = found
        if (record.cortaxStatus !== 'SUBMITTED') {
          return mockError(
            409,
            'cortaxNotSubmitted',
            'The invoice is not waiting for CORTAX.'
          )
        }
        const now = new Date().toISOString()
        record.cortaxStatus = 'CONFIRMED'
        record.cortaxConfirmedAt = now
        addInvoiceHistory(record, 'CORTAX_CONFIRMED', 'CORTAX', now)
        return { data: toInvoiceDetail(record) }
      },
      invalidatesTags: (_result, _error, id) => [
        { type: 'Invoice', id },
        { type: 'Invoice', id: 'LIST' },
      ],
    }),

    /** "Send invoice information to Company PIC": ISSUED → SENT. */
    sendInvoiceToPic: builder.mutation<InvoiceDetail, string>({
      queryFn: async (id, api) => {
        await mockDelay()
        const found = invoiceOr404(id)
        if ('error' in found) return found.error
        const { record } = found
        if (record.status !== 'ISSUED') {
          return mockError(
            409,
            'invoiceNotIssued',
            'Only issued invoices can be sent.'
          )
        }
        // SOW: tax invoice information is recorded against the invoice
        if (!record.taxInvoiceNumber) {
          return mockError(
            409,
            'taxInvoiceMissing',
            'Record the tax invoice number before sending the invoice.'
          )
        }
        const now = new Date().toISOString()
        record.status = 'SENT'
        record.sentAt = now
        addInvoiceHistory(
          record,
          'SENT_TO_PIC',
          performerName(api.getState()),
          now
        )
        return { data: toInvoiceDetail(record) }
      },
      invalidatesTags: (_result, _error, id) => [
        { type: 'Invoice', id },
        { type: 'Invoice', id: 'LIST' },
        { type: 'Dashboard', id: 'SUMMARY' },
      ],
    }),
  }),
})

export const {
  useGetFinanceDashboardSummaryQuery,
  useGetDepositTransactionsQuery,
  useGetDepositTransactionQuery,
  useDecideDepositTransactionMutation,
  useGetCompanyAccountsQuery,
  useGetCompanyAccountQuery,
  useGetDeductionsQuery,
  useGetDeductionQuery,
  useCreateDeductionMutation,
  useGetInvoicesQuery,
  useGetInvoiceQuery,
  useUpdateInvoiceMutation,
  useIssueInvoiceMutation,
  useCaptureTaxInvoiceMutation,
  useSubmitInvoiceToCortaxMutation,
  useRefreshCortaxStatusMutation,
  useSendInvoiceToPicMutation,
} = financeApi

export default financeApi
