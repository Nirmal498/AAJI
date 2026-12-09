/**
 * AAJI Finance API contract (SOW Module 5).
 *
 * End-to-end flow:
 * 1. The Company PIC submits a top-up (Module 4). It is a PENDING deposit
 *    transaction in the Finance verification queue.
 * 2. Finance approves it (the amount joins the company balance) or returns it
 *    with a remark (the PIC corrects and resubmits it).
 * 3. Finance deducts the certification fee of approved candidates from the
 *    company balance. The deduction is the financial transaction; those
 *    candidates become financially verified, so the AAJI Admin can confirm
 *    their eligibility (Module 6).
 * 4. Each deduction creates a draft invoice. Finance issues it, captures the
 *    tax invoice number, processes it through CORTAX when the interface is
 *    available, and sends it to the Company PIC.
 *
 * The types describe the JSON in `src/Mocks/Finance/*.response.json` and stay
 * the same when the mock `queryFn` endpoints become real `query` endpoints.
 */

// ─── Shared ───────────────────────────────────────────────────────────────────

export interface ListResponse<T> {
  data: T[]
  page: number
  pageSize: number
  total: number
}

export interface DetailResponse<T> {
  data: T
}

/** Query arguments shared by every list endpoint. */
export interface ListQueryArgs {
  page?: number
  pageSize?: number
  /** Free-text search */
  q?: string
  /** `<field>:<asc|desc>` */
  sort?: string
}

/**
 * [Placeholder values] AAJI Finance has not confirmed the fee, the tax rate or
 * the issuer details yet.
 */
export interface FinanceConfig {
  currency: 'IDR'
  /** Certification fee per candidate, tax included */
  feePerCandidate: number
  /** VAT rate applied to the fee, e.g. 11 */
  taxRatePercent: number
  issuer: {
    name: string
    npwp: string
    address: string
  }
  /** Company NPWP (tax id) by company id, prefilled on new invoices */
  companyNpwp: Record<string, string>
}

// ─── Deposit transactions (Modules 4 and 5) ─────────────────────────────────

/** Same values as the Company PIC top-up status. */
export type DepositTransactionStatus = 'PENDING' | 'APPROVED' | 'RETURNED'

/** Decisions AAJI Finance can record on a pending deposit. */
export type DepositDecision = Exclude<DepositTransactionStatus, 'PENDING'>

export type DepositHistoryAction =
  'SUBMITTED' | 'RESUBMITTED' | 'APPROVED' | 'RETURNED'

export interface DepositTransactionHistoryItem {
  id: string
  /** ISO 8601 */
  date: string
  action: DepositHistoryAction
  performedBy: string
  comment: string | null
}

/** One row of the Deposit Verification list. */
export interface DepositTransactionListItem {
  id: string
  companyId: string
  companyName: string
  submittedBy: string
  /** ISO 8601 */
  submittedAt: string
  /** yyyy-mm-dd */
  transferDate: string
  bankReference: string
  amount: number
  currency: 'IDR'
  status: DepositTransactionStatus
  /** Finance remark, set when the deposit is returned */
  remark: string | null
  verifiedBy: string | null
  /** ISO 8601 */
  verifiedAt: string | null
}

/** Company balance at the time the detail is read. */
export interface CompanyBalanceSnapshot {
  balance: number
  candidatesDue: number
  feesDue: number
}

export interface DepositTransactionDetail extends DepositTransactionListItem {
  proof: {
    fileName: string
    sizeBytes: number
    mimeType: string
  }
  account: CompanyBalanceSnapshot
  /** Newest first */
  history: DepositTransactionHistoryItem[]
}

export interface DepositTransactionQueryArgs extends ListQueryArgs {
  status?: DepositTransactionStatus
  companyId?: string
  /** yyyy-mm-dd, compared with the submission date */
  submittedFrom?: string
  submittedTo?: string
}

export interface DecideDepositTransactionArgs {
  id: string
  decision: DepositDecision
  /** Mandatory for RETURNED */
  comment?: string
}

// ─── Company accounts and fee deductions (Module 5) ─────────────────────────

/** An approved candidate whose certification fee is not deducted yet. */
export interface CandidateDue {
  id: string
  fullName: string
  agentCode: string
  scheme: string | null
  /** ISO 8601, AAJI Admin approval date */
  approvedAt: string | null
}

/** Deposit balance of one company. */
export interface CompanyAccount {
  companyId: string
  companyName: string
  currency: 'IDR'
  /** Sum of approved top-ups */
  approvedTopUps: number
  /** Sum of processed deductions */
  deducted: number
  /** approvedTopUps − deducted */
  balance: number
  pendingTopUps: number
  pendingCount: number
  feePerCandidate: number
  candidatesDue: number
  feesDue: number
  /** Part of the fees due the balance does not cover (0 when covered) */
  shortfall: number
}

export interface CompanyAccountDetail extends CompanyAccount {
  candidates: CandidateDue[]
}

export interface DeductionCandidate {
  id: string
  fullName: string
  agentCode: string
  scheme: string | null
}

/** One fee deduction: the financial transaction an invoice is linked to. */
export interface DeductionListItem {
  id: string
  /** e.g. DED-2026-007 */
  deductionNumber: string
  companyId: string
  companyName: string
  candidateCount: number
  feePerCandidate: number
  amount: number
  currency: 'IDR'
  processedBy: string
  /** ISO 8601 */
  processedAt: string
  invoiceId: string
  invoiceNumber: string
}

export interface DeductionDetail extends DeductionListItem {
  candidates: DeductionCandidate[]
  /** Company balance before and after this deduction */
  balanceBefore: number
  balanceAfter: number
  remark: string | null
}

export interface DeductionQueryArgs extends ListQueryArgs {
  companyId?: string
}

export interface CreateDeductionArgs {
  companyId: string
  candidateIds: string[]
  remark?: string
}

// ─── Invoices (Module 5) ─────────────────────────────────────────────────────

/** DRAFT → ISSUED (processed) → SENT (to the Company PIC). */
export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'SENT'

/** CORTAX processing, subject to the interface being available. */
export type CortaxStatus = 'NOT_SUBMITTED' | 'SUBMITTED' | 'CONFIRMED'

export type InvoiceHistoryAction =
  | 'GENERATED'
  | 'UPDATED'
  | 'ISSUED'
  | 'TAX_INVOICE_CAPTURED'
  | 'CORTAX_SUBMITTED'
  | 'CORTAX_CONFIRMED'
  | 'SENT_TO_PIC'

export interface InvoiceHistoryItem {
  id: string
  /** ISO 8601 */
  date: string
  action: InvoiceHistoryAction
  performedBy: string
  comment: string | null
}

export interface InvoiceListItem {
  id: string
  /** e.g. INV-2026-007 */
  invoiceNumber: string
  deductionId: string
  deductionNumber: string
  companyId: string
  companyName: string
  candidateCount: number
  /** Tax base (DPP) */
  subtotal: number
  taxAmount: number
  /** Equals the deducted amount */
  totalAmount: number
  currency: 'IDR'
  status: InvoiceStatus
  cortaxStatus: CortaxStatus
  taxInvoiceNumber: string | null
  /** ISO 8601 */
  createdAt: string
  issuedAt: string | null
  sentAt: string | null
}

/** One certification fee line per candidate (quantity 1). */
export interface InvoiceLineItem {
  candidateId: string
  fullName: string
  agentCode: string
  scheme: string | null
  /** Tax base per candidate */
  unitAmount: number
  amount: number
}

export interface InvoiceBillTo {
  name: string
  npwp: string
  address: string
}

export interface InvoiceDetail extends InvoiceListItem {
  billTo: InvoiceBillTo
  issuer: FinanceConfig['issuer']
  taxRatePercent: number
  lineItems: InvoiceLineItem[]
  notes: string | null
  /** yyyy-mm-dd */
  taxInvoiceDate: string | null
  cortaxReference: string | null
  cortaxSubmittedAt: string | null
  cortaxConfirmedAt: string | null
  /** Newest first */
  history: InvoiceHistoryItem[]
}

export interface InvoiceQueryArgs extends ListQueryArgs {
  status?: InvoiceStatus
  cortaxStatus?: CortaxStatus
  companyId?: string
}

export interface UpdateInvoiceArgs {
  id: string
  billTo: InvoiceBillTo
  notes?: string
}

export interface CaptureTaxInvoiceArgs {
  id: string
  taxInvoiceNumber: string
  /** yyyy-mm-dd */
  taxInvoiceDate: string
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export type FinanceActivityType =
  | 'DEPOSIT_SUBMITTED'
  | 'DEPOSIT_APPROVED'
  | 'DEPOSIT_RETURNED'
  | 'FEE_DEDUCTED'
  | 'INVOICE_ISSUED'
  | 'INVOICE_SENT'

export interface FinanceActivity {
  id: string
  type: FinanceActivityType
  /** ISO 8601 */
  date: string
  actor: string
  companyName: string
  reference: string
  amount: number
}

export interface FinanceDashboardSummary {
  /** ISO 8601 */
  asOf: string
  pendingDeposits: number
  pendingDepositAmount: number
  returnedDeposits: number
  candidatesAwaitingDeduction: number
  companiesWithShortfall: number
  draftInvoices: number
  awaitingTaxInvoice: number
  awaitingSend: number
  totalApprovedDeposits: number
  totalDeducted: number
  /** Newest first, at most 10 */
  recentActivity: FinanceActivity[]
}
