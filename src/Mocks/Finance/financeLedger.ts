import { getEligibilityDb } from '@project/Mocks/AajiAdmin/eligibilityDb'
import type { InvoiceRecord } from '@project/Mocks/Finance/financeDb'
import {
  getFinanceConfig,
  getFinanceDb,
} from '@project/Mocks/Finance/financeDb'
import {
  allDeposits,
  companyName,
  type FinanceMockError,
} from '@project/Mocks/Finance/financeDeposits'
import {
  buildInvoice,
  nextDeductionNumber,
  nextInvoiceNumber,
} from '@project/Mocks/Finance/financeInvoices'
import type {
  CandidateDue,
  CompanyAccount,
  CompanyAccountDetail,
  CreateDeductionArgs,
  DeductionDetail,
} from '@project/Types/Features/finance'

/**
 * Company deposit balance and certification fee deductions (SOW Module 5).
 *
 * balance = approved top-ups − processed deductions. Candidates are "due" when
 * the Company PIC and the AAJI Admin approved them and their fee has not been
 * deducted yet (eligibility case with financial verification PENDING).
 */

const MAX_REMARK_LENGTH = 500

/** Approved candidates of a company whose fee is not deducted yet. */
export const getCandidatesDue = (companyId: string): CandidateDue[] => {
  const { list, details } = getEligibilityDb()
  return list
    .filter(
      (row) =>
        row.companyId === companyId &&
        row.picApproval.status === 'APPROVED' &&
        row.adminApproval.status === 'APPROVED' &&
        row.financialVerificationStatus === 'PENDING' &&
        row.eligibilityStatus !== 'REJECTED'
    )
    .map((row) => ({
      id: row.id,
      fullName: row.fullName,
      agentCode: row.agentCode,
      scheme: row.scheme,
      approvedAt: details[row.id]?.adminApproval.decidedAt ?? null,
    }))
    .sort((a, b) => (a.approvedAt ?? '').localeCompare(b.approvedAt ?? ''))
}

export const getCompanyAccount = (companyId: string): CompanyAccount => {
  const { feePerCandidate, currency } = getFinanceConfig()
  const deposits = allDeposits().filter((ref) => ref.companyId === companyId)
  const sum = (status: string) =>
    deposits
      .filter((ref) => ref.record.status === status)
      .reduce((total, ref) => total + ref.record.amount, 0)
  const approvedTopUps = sum('APPROVED')
  const deducted = getFinanceDb()
    .deductions.filter((item) => item.companyId === companyId)
    .reduce((total, item) => total + item.amount, 0)
  const balance = approvedTopUps - deducted
  const candidatesDue = getCandidatesDue(companyId).length
  const feesDue = candidatesDue * feePerCandidate
  return {
    companyId,
    companyName: companyName(companyId),
    currency,
    approvedTopUps,
    deducted,
    balance,
    pendingTopUps: sum('PENDING'),
    pendingCount: deposits.filter((ref) => ref.record.status === 'PENDING')
      .length,
    feePerCandidate,
    candidatesDue,
    feesDue,
    shortfall: Math.max(feesDue - balance, 0),
  }
}

export const getCompanyAccountDetail = (
  companyId: string
): CompanyAccountDetail => ({
  ...getCompanyAccount(companyId),
  candidates: getCandidatesDue(companyId),
})

/** Every company with a top-up, a deduction or a candidate due. */
export const listCompanyAccounts = (): CompanyAccount[] => {
  const ids = new Set<string>([
    ...allDeposits().map((ref) => ref.companyId),
    ...getFinanceDb().deductions.map((item) => item.companyId),
    ...getEligibilityDb()
      .list.filter((row) => row.financialVerificationStatus === 'PENDING')
      .map((row) => row.companyId),
  ])
  return [...ids]
    .map(getCompanyAccount)
    .sort((a, b) => a.companyName.localeCompare(b.companyName))
}

/** Marks candidates as financially verified for the AAJI Admin (Module 6). */
const markFinanciallyVerified = (candidateIds: string[]): void => {
  const { list, details } = getEligibilityDb()
  const wanted = new Set(candidateIds)
  for (const row of [...list, ...Object.values(details)]) {
    if (wanted.has(row.id)) row.financialVerificationStatus = 'VERIFIED'
  }
}

const fail = (status: number, code: string, message: string) => ({
  error: { status, code, message } satisfies FinanceMockError,
})

/**
 * Deducts the fee of the selected candidates from the company balance and
 * creates the linked draft invoice.
 * SOW: deduction only after verification/approval, so only approved top-ups
 * count towards the balance and the balance must cover the deduction.
 */
export const createDeduction = (
  args: CreateDeductionArgs,
  by: string,
  at: string
):
  | { error: FinanceMockError }
  | { deduction: DeductionDetail; invoice: InvoiceRecord } => {
  const ids = [...new Set(args.candidateIds)]
  if (ids.length === 0) {
    return fail(400, 'candidatesRequired', 'Select at least one candidate.')
  }
  const remark = args.remark?.trim() ?? ''
  if (remark.length > MAX_REMARK_LENGTH) {
    return fail(400, 'remarkTooLong', 'The remark is too long.')
  }
  const due = getCandidatesDue(args.companyId)
  const selected = ids.map((id) => due.find((candidate) => candidate.id === id))
  if (selected.some((candidate) => !candidate)) {
    return fail(
      409,
      'candidateNotDue',
      'A selected candidate is no longer waiting for a fee deduction.'
    )
  }
  const account = getCompanyAccount(args.companyId)
  const amount = ids.length * account.feePerCandidate
  if (amount > account.balance) {
    return fail(
      409,
      'insufficientBalance',
      'The company balance does not cover this deduction.'
    )
  }

  const db = getFinanceDb()
  const stamp = String(Date.now())
  const deductionNumber = nextDeductionNumber(db.deductions)
  const invoiceNumber = nextInvoiceNumber(db.invoices)
  const invoiceId = `inv-${stamp}`
  const deduction: DeductionDetail = {
    id: `ded-${stamp}`,
    deductionNumber,
    companyId: args.companyId,
    companyName: account.companyName,
    candidateCount: ids.length,
    feePerCandidate: account.feePerCandidate,
    amount,
    currency: account.currency,
    processedBy: by,
    processedAt: at,
    invoiceId,
    invoiceNumber,
    candidates: selected
      .filter((candidate) => candidate !== undefined)
      .map(({ id, fullName, agentCode, scheme }) => ({
        id,
        fullName,
        agentCode,
        scheme,
      })),
    balanceBefore: account.balance,
    balanceAfter: account.balance - amount,
    remark: remark || null,
  }
  const invoice = buildInvoice(deduction, invoiceId, invoiceNumber, by, at)
  db.deductions.unshift(deduction)
  db.invoices.unshift(invoice)
  markFinanciallyVerified(ids)
  return { deduction, invoice }
}
