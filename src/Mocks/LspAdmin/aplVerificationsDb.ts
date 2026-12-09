import detailJson from '@project/Mocks/LspAdmin/lsp.apl-verifications.detail.response.json'
import historyJson from '@project/Mocks/LspAdmin/lsp.apl-verifications.history.response.json'
import listJson from '@project/Mocks/LspAdmin/lsp.apl-verifications.list.response.json'
import type {
  DetailResponse,
  ListResponse,
} from '@project/Types/Features/admin'
import type {
  LspAplHistoryItem,
  LspAplVerificationDetail,
  LspAplVerificationListItem,
} from '@project/Types/Features/lsp'

/** A stored list row. `waitingDays` is worked out when the list is read. */
export type StoredAplListItem = Omit<LspAplVerificationListItem, 'waitingDays'>

/**
 * In-memory copy of the APL Verification mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface AplVerificationsDb {
  list: StoredAplListItem[]
  details: Record<string, LspAplVerificationDetail>
  history: Record<string, LspAplHistoryItem[]>
}

let db: AplVerificationsDb | null = null

export const getAplVerificationsDb = (): AplVerificationsDb => {
  db ??= {
    list: structuredClone(
      (listJson as unknown as ListResponse<StoredAplListItem>).data
    ),
    details: structuredClone(
      (
        detailJson as unknown as DetailResponse<
          Record<string, LspAplVerificationDetail>
        >
      ).data
    ),
    history: structuredClone(
      (
        historyJson as unknown as DetailResponse<
          Record<string, LspAplHistoryItem[]>
        >
      ).data
    ),
  }
  return db
}
