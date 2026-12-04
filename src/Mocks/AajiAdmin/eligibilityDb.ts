import detailJson from '@project/Mocks/AajiAdmin/eligibility.detail.response.json'
import historyJson from '@project/Mocks/AajiAdmin/eligibility.history.response.json'
import listJson from '@project/Mocks/AajiAdmin/eligibility.list.response.json'
import type {
  DetailResponse,
  EligibilityDetail,
  EligibilityHistoryItem,
  EligibilityListItem,
  ListResponse,
} from '@project/Types/Features/admin'

/**
 * In-memory copy of the Eligibility mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface EligibilityDb {
  list: EligibilityListItem[]
  details: Record<string, EligibilityDetail>
  history: Record<string, EligibilityHistoryItem[]>
}

let db: EligibilityDb | null = null

export const getEligibilityDb = (): EligibilityDb => {
  db ??= {
    list: structuredClone(
      (listJson as unknown as ListResponse<EligibilityListItem>).data
    ),
    details: structuredClone(
      (
        detailJson as unknown as DetailResponse<
          Record<string, EligibilityDetail>
        >
      ).data
    ),
    history: structuredClone(
      (
        historyJson as unknown as DetailResponse<
          Record<string, EligibilityHistoryItem[]>
        >
      ).data
    ),
  }
  return db
}
