import { getCompaniesDb } from '@project/Mocks/AajiAdmin/companiesDb'
import {
  getFinanceConfig,
  getFinanceDb,
  type InvoiceRecord,
} from '@project/Mocks/Finance/financeDb'
import type {
  DeductionDetail,
  InvoiceDetail,
  InvoiceHistoryAction,
  InvoiceListItem,
} from '@project/Types/Features/finance'

/** NPWP: 15 digits (old format) or 16 digits, separators allowed. */
export const NPWP_PATTERN = /^\d{15,16}$/
/** Tax invoice number (NSFP): 16 or 17 digits, separators allowed. */
export const TAX_INVOICE_PATTERN = /^\d{16,17}$/

/** Removes the dots, dashes and spaces people type in tax numbers. */
export const digitsOnly = (value: string): string =>
  value.replace(/[\s.-]/g, '')

const nextNumber = (prefix: string, existing: string[]): string => {
  const max = existing.reduce((highest, value) => {
    const suffix = Number(value.split('-').pop())
    return Number.isFinite(suffix) ? Math.max(highest, suffix) : highest
  }, 0)
  return `${prefix}-2026-${String(max + 1).padStart(3, '0')}`
}

export const nextInvoiceNumber = (invoices: InvoiceRecord[]): string =>
  nextNumber(
    'INV',
    invoices.map((item) => item.invoiceNumber)
  )

export const nextDeductionNumber = (deductions: DeductionDetail[]): string =>
  nextNumber(
    'DED',
    deductions.map((item) => item.deductionNumber)
  )

/** Tax base of a tax-inclusive amount. */
export const taxBase = (amount: number, ratePercent: number): number =>
  Math.round((amount * 100) / (100 + ratePercent))

/**
 * Draft invoice for a fee deduction. SOW Module 5: invoice processing is
 * linked to the corresponding financial transaction. The deducted amount is
 * the invoice total; the fee includes VAT.
 */
export const buildInvoice = (
  deduction: DeductionDetail,
  invoiceId: string,
  invoiceNumber: string,
  by: string,
  at: string
): InvoiceRecord => {
  const { taxRatePercent, companyNpwp } = getFinanceConfig()
  const company = getCompaniesDb().find(
    (item) => item.id === deduction.companyId
  )
  const unitAmount = taxBase(deduction.feePerCandidate, taxRatePercent)
  const subtotal = unitAmount * deduction.candidateCount
  return {
    id: invoiceId,
    invoiceNumber,
    deductionId: deduction.id,
    deductionNumber: deduction.deductionNumber,
    companyId: deduction.companyId,
    companyName: deduction.companyName,
    candidateCount: deduction.candidateCount,
    subtotal,
    taxAmount: deduction.amount - subtotal,
    totalAmount: deduction.amount,
    currency: 'IDR',
    status: 'DRAFT',
    cortaxStatus: 'NOT_SUBMITTED',
    taxInvoiceNumber: null,
    createdAt: at,
    issuedAt: null,
    sentAt: null,
    billTo: {
      name: deduction.companyName,
      npwp: companyNpwp[deduction.companyId] ?? '',
      address: company?.address ?? '',
    },
    taxRatePercent,
    lineItems: deduction.candidates.map((candidate) => ({
      candidateId: candidate.id,
      fullName: candidate.fullName,
      agentCode: candidate.agentCode,
      scheme: candidate.scheme,
      unitAmount,
      amount: unitAmount,
    })),
    notes: null,
    taxInvoiceDate: null,
    cortaxReference: null,
    cortaxSubmittedAt: null,
    cortaxConfirmedAt: null,
    history: [
      {
        id: `${invoiceId}-h1`,
        date: at,
        action: 'GENERATED',
        performedBy: by,
        comment: null,
      },
    ],
  }
}

export const toInvoiceListItem = (record: InvoiceRecord): InvoiceListItem => ({
  id: record.id,
  invoiceNumber: record.invoiceNumber,
  deductionId: record.deductionId,
  deductionNumber: record.deductionNumber,
  companyId: record.companyId,
  companyName: record.companyName,
  candidateCount: record.candidateCount,
  subtotal: record.subtotal,
  taxAmount: record.taxAmount,
  totalAmount: record.totalAmount,
  currency: record.currency,
  status: record.status,
  cortaxStatus: record.cortaxStatus,
  taxInvoiceNumber: record.taxInvoiceNumber,
  createdAt: record.createdAt,
  issuedAt: record.issuedAt,
  sentAt: record.sentAt,
})

export const toInvoiceDetail = (record: InvoiceRecord): InvoiceDetail => ({
  ...structuredClone(record),
  issuer: getFinanceConfig().issuer,
})

/** Adds an audit entry, newest first. */
export const addInvoiceHistory = (
  record: InvoiceRecord,
  action: InvoiceHistoryAction,
  by: string,
  at: string,
  comment: string | null = null
): void => {
  record.history = [
    {
      id: `${record.id}-h${String(record.history.length + 1)}-${String(Date.now())}`,
      date: at,
      action,
      performedBy: by,
      comment,
    },
    ...record.history,
  ]
}

/** Invoices AAJI Finance has sent to a company (Company PIC view). */
export const sentInvoicesOf = (companyId: string): InvoiceRecord[] =>
  getFinanceDb().invoices.filter(
    (item) => item.companyId === companyId && item.status === 'SENT'
  )
