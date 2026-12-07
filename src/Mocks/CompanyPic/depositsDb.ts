import detailJson from '@project/Mocks/CompanyPic/deposits.detail.response.json'
import listJson from '@project/Mocks/CompanyPic/deposits.list.response.json'
import type {
  DetailResponse,
  ListResponse,
} from '@project/Types/Features/admin'
import type {
  DepositDetail,
  DepositListItem,
} from '@project/Types/Features/companyPic'

/**
 * In-memory copy of the Company PIC Deposit Management mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface DepositsDb {
  list: DepositListItem[]
  details: Record<string, DepositDetail>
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
