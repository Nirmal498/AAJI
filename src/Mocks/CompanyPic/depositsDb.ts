import configJson from '@project/Mocks/CompanyPic/deposits.config.response.json'
import detailJson from '@project/Mocks/CompanyPic/deposits.detail.response.json'
import listJson from '@project/Mocks/CompanyPic/deposits.list.response.json'
import type {
  DetailResponse,
  ListResponse,
} from '@project/Types/Features/admin'
import type {
  DepositDetail,
  DepositListItem,
  TransferAccount,
} from '@project/Types/Features/companyPic'

/**
 * In-memory copy of the Company PIC Deposit Top-Up mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface DepositsDb {
  list: DepositListItem[]
  details: Record<string, DepositDetail>
}

/**
 * Finance data (SOW Module 5) that has no source yet: the fee charged per
 * candidate and how many candidates' fees Finance has already deducted.
 */
export interface DepositConfig {
  currency: 'IDR'
  feePerCandidate: number
  settledCandidates: number
  /** Placeholder until AAJI Finance confirms the receiving account */
  transferAccount: TransferAccount
}

let db: DepositsDb | null = null

export const getDepositsDb = (): DepositsDb => {
  db ??= {
    list: structuredClone(
      (listJson as unknown as ListResponse<DepositListItem>).data
    ),
    details: structuredClone(
      (detailJson as unknown as DetailResponse<Record<string, DepositDetail>>)
        .data
    ),
  }
  return db
}

export const getDepositConfig = (): DepositConfig =>
  (configJson as unknown as DetailResponse<DepositConfig>).data
