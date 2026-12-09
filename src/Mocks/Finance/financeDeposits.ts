import { getCompaniesDb } from '@project/Mocks/AajiAdmin/companiesDb'
import { PIC_COMPANY_ID } from '@project/Mocks/CompanyPic/constants'
import { getDepositsDb } from '@project/Mocks/CompanyPic/depositsDb'
import { getFinanceDb } from '@project/Mocks/Finance/financeDb'
import type { DepositDetail } from '@project/Types/Features/companyPic'
import type {
  DepositDecision,
  DepositTransactionListItem,
} from '@project/Types/Features/finance'

/**
 * One view over every company's top-ups (SOW Modules 4 and 5).
 *
 * The Company PIC's own top-ups live in the Company PIC store and the other
 * companies' in the Finance store. Finance reads both and writes its decision
 * back to the record it came from, so the Company PIC sees the result at once.
 */
export interface DepositRef {
  companyId: string
  record: DepositDetail
}

export interface FinanceMockError {
  status: number
  code: string
  message: string
}

/** Company name from the Companies master data. */
export const companyName = (companyId: string): string =>
  getCompaniesDb().find((company) => company.id === companyId)?.name ??
  companyId

export const allDeposits = (): DepositRef[] => [
  ...Object.values(getDepositsDb().details).map((record) => ({
    companyId: PIC_COMPANY_ID,
    record,
  })),
  ...getFinanceDb().deposits.map((record) => ({
    companyId: record.companyId,
    record,
  })),
]

export const findDeposit = (id: string): DepositRef | undefined =>
  allDeposits().find((ref) => ref.record.id === id)

export const toDepositListItem = ({
  companyId,
  record,
}: DepositRef): DepositTransactionListItem => ({
  id: record.id,
  companyId,
  companyName: companyName(companyId),
  submittedBy: record.submittedBy,
  submittedAt: record.submittedAt,
  transferDate: record.transferDate,
  bankReference: record.bankReference,
  amount: record.amount,
  currency: record.currency,
  status: record.status,
  remark: record.remark,
  verifiedBy: record.verifiedBy,
  verifiedAt: record.verifiedAt,
})

/**
 * Records an approve or return decision on a pending top-up.
 * SOW: only submitted deposits can be reviewed; returning needs a remark.
 */
export const decideDeposit = (
  id: string,
  decision: DepositDecision,
  comment: string | undefined,
  by: string,
  at: string
): { error: FinanceMockError } | { ref: DepositRef } => {
  const ref = findDeposit(id)
  if (!ref) {
    return {
      error: {
        status: 404,
        code: 'depositNotFound',
        message: 'Deposit transaction not found.',
      },
    }
  }
  if (ref.record.status !== 'PENDING') {
    return {
      error: {
        status: 409,
        code: 'depositAlreadyDecided',
        message: 'A decision has already been recorded on this deposit.',
      },
    }
  }
  const trimmed = comment?.trim() ?? ''
  if (decision === 'RETURNED' && !trimmed) {
    return {
      error: {
        status: 400,
        code: 'remarkRequired',
        message: 'A remark is required when returning a deposit.',
      },
    }
  }
  const remark = decision === 'RETURNED' ? trimmed : null
  const { record } = ref
  record.status = decision
  record.remark = remark
  record.verifiedBy = by
  record.verifiedAt = at
  record.history = [
    {
      id: `${id}-h${String(Date.now())}`,
      date: at,
      action: decision,
      performedBy: by,
      comment: trimmed || null,
    },
    ...record.history,
  ]
  // The Company PIC list keeps its own row copy of status and remark
  if (ref.companyId === PIC_COMPANY_ID) {
    const row = getDepositsDb().list.find((item) => item.id === id)
    if (row) {
      row.status = decision
      row.remark = remark
    }
  }
  return { ref }
}
