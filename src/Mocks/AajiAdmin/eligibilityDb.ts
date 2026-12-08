import detailJson from '@project/Mocks/AajiAdmin/eligibility.detail.response.json'
import historyJson from '@project/Mocks/AajiAdmin/eligibility.history.response.json'
import listJson from '@project/Mocks/AajiAdmin/eligibility.list.response.json'
import picDetailJson from '@project/Mocks/CompanyPic/eligibility.pic-company.detail.response.json'
import picHistoryJson from '@project/Mocks/CompanyPic/eligibility.pic-company.history.response.json'
import picListJson from '@project/Mocks/CompanyPic/eligibility.pic-company.list.response.json'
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
  if (!db) {
    db = {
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
    // Eligibility cases of the Company PIC's approved agents (see
    // Mocks/CompanyPic/eligibility.pic-company.*.response.json).
    db.list.push(
      ...structuredClone(
        (picListJson as unknown as ListResponse<EligibilityListItem>).data
      )
    )
    Object.assign(
      db.details,
      structuredClone(
        (
          picDetailJson as unknown as DetailResponse<
            Record<string, EligibilityDetail>
          >
        ).data
      )
    )
    Object.assign(
      db.history,
      structuredClone(
        (
          picHistoryJson as unknown as DetailResponse<
            Record<string, EligibilityHistoryItem[]>
          >
        ).data
      )
    )
  }
  return db
}
