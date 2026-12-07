import detailJson from '@project/Mocks/CompanyPic/scheme-assignment.detail.response.json'
import listJson from '@project/Mocks/CompanyPic/scheme-assignment.list.response.json'
import type {
  DetailResponse,
  ListResponse,
} from '@project/Types/Features/admin'
import type {
  SchemeAssignmentDetail,
  SchemeAssignmentItem,
} from '@project/Types/Features/companyPic'

/**
 * In-memory copy of the Company PIC Scheme & Form Assignment mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface SchemeAssignmentDb {
  list: SchemeAssignmentItem[]
  details: Record<string, SchemeAssignmentDetail>
}

let db: SchemeAssignmentDb | null = null

export const getSchemeAssignmentDb = (): SchemeAssignmentDb => {
  db ??= {
    list: structuredClone(
      (listJson as unknown as ListResponse<SchemeAssignmentItem>).data
    ),
    details: structuredClone(
      (
        detailJson as unknown as DetailResponse<
          Record<string, SchemeAssignmentDetail>
        >
      ).data
    ),
  }
  return db
}
