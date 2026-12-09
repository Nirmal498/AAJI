/**
 * AAJI Finance label lookups (SOW Module 5). Values are i18n keys.
 * Statuses render through `StatusBadge` (`admin.status.*`); these maps feed
 * filters and history tables.
 */
import type {
  CortaxStatus,
  DepositHistoryAction,
  DepositTransactionStatus,
  FinanceActivityType,
  InvoiceHistoryAction,
  InvoiceStatus,
} from '@project/Types/Features/finance'
import type { SelectOption } from '@project/Utils/adminLookups'
import { formatCurrency } from '@project/Utils/stringUtils'

type Translate = (key: string) => string

/** Translated label of a code; unknown codes are shown as they are. */
export const labelOf = (
  t: Translate,
  labels: Record<string, string>,
  code: string
): string => {
  const key = labels[code]
  return key ? t(key) : code
}

/** Select options from a label map, in the map's order. */
export const toOptions = (
  t: Translate,
  labels: Record<string, string>
): SelectOption[] =>
  Object.entries(labels).map(([value, key]) => ({ value, label: t(key) }))

export const DEPOSIT_STATUS_LABELS: Record<DepositTransactionStatus, string> = {
  PENDING: 'admin.status.PENDING',
  APPROVED: 'admin.status.APPROVED',
  RETURNED: 'admin.status.RETURNED',
}

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: 'admin.status.DRAFT',
  ISSUED: 'admin.status.ISSUED',
  SENT: 'admin.status.SENT',
}

export const CORTAX_STATUS_LABELS: Record<CortaxStatus, string> = {
  NOT_SUBMITTED: 'admin.status.NOT_SUBMITTED',
  SUBMITTED: 'admin.status.SUBMITTED',
  CONFIRMED: 'admin.status.CONFIRMED',
}

export const DEPOSIT_HISTORY_ACTION_LABELS: Record<
  DepositHistoryAction,
  string
> = {
  SUBMITTED: 'finance.historyAction.deposit.SUBMITTED',
  RESUBMITTED: 'finance.historyAction.deposit.RESUBMITTED',
  APPROVED: 'finance.historyAction.deposit.APPROVED',
  RETURNED: 'finance.historyAction.deposit.RETURNED',
}

export const INVOICE_HISTORY_ACTION_LABELS: Record<
  InvoiceHistoryAction,
  string
> = {
  GENERATED: 'finance.historyAction.invoice.GENERATED',
  UPDATED: 'finance.historyAction.invoice.UPDATED',
  ISSUED: 'finance.historyAction.invoice.ISSUED',
  TAX_INVOICE_CAPTURED: 'finance.historyAction.invoice.TAX_INVOICE_CAPTURED',
  CORTAX_SUBMITTED: 'finance.historyAction.invoice.CORTAX_SUBMITTED',
  CORTAX_CONFIRMED: 'finance.historyAction.invoice.CORTAX_CONFIRMED',
  SENT_TO_PIC: 'finance.historyAction.invoice.SENT_TO_PIC',
}

export const ACTIVITY_LABELS: Record<FinanceActivityType, string> = {
  DEPOSIT_SUBMITTED: 'finance.dashboard.activity.DEPOSIT_SUBMITTED',
  DEPOSIT_APPROVED: 'finance.dashboard.activity.DEPOSIT_APPROVED',
  DEPOSIT_RETURNED: 'finance.dashboard.activity.DEPOSIT_RETURNED',
  FEE_DEDUCTED: 'finance.dashboard.activity.FEE_DEDUCTED',
  INVOICE_ISSUED: 'finance.dashboard.activity.INVOICE_ISSUED',
  INVOICE_SENT: 'finance.dashboard.activity.INVOICE_SENT',
}

/** Rupiah amount, e.g. "Rp 2.500.000". */
export const money = (value: number): string => formatCurrency(value, 'IDR')

/** Groups tax numbers in fours so they are easier to read and compare. */
export const formatTaxNumber = (value: string | null): string | null =>
  value ? value.replace(/(\d{4})(?=\d)/g, '$1 ') : null
