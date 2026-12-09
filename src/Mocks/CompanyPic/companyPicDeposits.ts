import { PIC_COMPANY_ID } from '@project/Mocks/CompanyPic/constants'
import {
  getDepositConfig,
  getDepositsDb,
} from '@project/Mocks/CompanyPic/depositsDb'
import { getCompanyAccount } from '@project/Mocks/Finance/financeLedger'
import type {
  DepositStatus,
  DepositSummary,
  SubmitDepositArgs,
  TransferProof,
} from '@project/Types/Features/companyPic'

/** Largest single top-up the mock accepts (Rp 10 billion). */
export const MAX_AMOUNT = 10_000_000_000
export const PROOF_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
] as const
export const MAX_PROOF_BYTES = 5 * 1024 * 1024
/** 3 to 50 characters: letters, digits and - / _ . */
export const BANK_REFERENCE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\-/_.]{2,49}$/

export interface DepositError {
  status: number
  code: string
  message: string
}

/** Today as yyyy-mm-dd in local time, the latest allowed transfer date. */
export const todayIso = (): string => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${String(now.getFullYear())}-${month}-${day}`
}

/**
 * Cards above the form. The balance, fee and candidates due come from the AAJI
 * Finance ledger, so a Finance approval or fee deduction shows here at once.
 */
export const getDepositSummary = (): DepositSummary => {
  const { transferAccount } = getDepositConfig()
  const { list } = getDepositsDb()
  const count = (status: DepositStatus) =>
    list.filter((item) => item.status === status).length
  const account = getCompanyAccount(PIC_COMPANY_ID)
  return {
    currency: account.currency,
    balance: account.balance,
    feePerCandidate: account.feePerCandidate,
    candidatesDue: account.candidatesDue,
    feesDue: account.feesDue,
    shortfall: account.shortfall,
    pendingCount: account.pendingCount,
    pendingAmount: account.pendingTopUps,
    returnedCount: count('RETURNED'),
    statusCounts: {
      PENDING: count('PENDING'),
      APPROVED: count('APPROVED'),
      RETURNED: count('RETURNED'),
    },
    transferAccount,
  }
}

const fail = (status: number, code: string, message: string) => ({
  error: { status, code, message } satisfies DepositError,
})

const isValidDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  )
}

const validateProof = (proof: TransferProof | undefined) => {
  if (!proof?.fileName) {
    return fail(400, 'proofRequired', 'The transfer proof is required.')
  }
  if (!(PROOF_MIME_TYPES as readonly string[]).includes(proof.mimeType)) {
    return fail(400, 'proofTypeInvalid', 'Upload a PDF, JPG or PNG file.')
  }
  if (proof.sizeBytes > MAX_PROOF_BYTES) {
    return fail(400, 'proofTooLarge', 'The file must be 5 MB or smaller.')
  }
  return null
}

/**
 * Checks a top-up before it is saved, for a new submission and a resubmission.
 * `ignoreId` is the top-up being resubmitted, so it can keep its own reference.
 */
export const validateTopUp = (
  args: SubmitDepositArgs,
  ignoreId?: string
): { error: DepositError } | { values: SubmitDepositArgs } => {
  if (
    !Number.isInteger(args.amount) ||
    args.amount <= 0 ||
    args.amount > MAX_AMOUNT
  ) {
    return fail(400, 'amountInvalid', 'Enter a valid amount.')
  }
  if (!isValidDate(args.transferDate)) {
    return fail(400, 'transferDateInvalid', 'Enter a valid date.')
  }
  if (args.transferDate > todayIso()) {
    return fail(
      400,
      'transferDateFuture',
      'The transfer date cannot be in the future.'
    )
  }
  const reference = args.bankReference.trim()
  if (!BANK_REFERENCE_PATTERN.test(reference)) {
    return fail(400, 'bankReferenceInvalid', 'The bank reference is invalid.')
  }
  const taken = getDepositsDb().list.some(
    (item) =>
      item.id !== ignoreId &&
      item.bankReference.toLowerCase() === reference.toLowerCase()
  )
  if (taken) {
    return fail(
      409,
      'bankReferenceTaken',
      'This bank reference was already used.'
    )
  }
  const proofError = validateProof(args.proof)
  if (proofError) return proofError
  return { values: { ...args, bankReference: reference } }
}
