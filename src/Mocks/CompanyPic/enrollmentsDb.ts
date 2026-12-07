import detailJson from '@project/Mocks/CompanyPic/enrollments.detail.response.json'
import listJson from '@project/Mocks/CompanyPic/enrollments.list.response.json'
import type {
  DetailResponse,
  ListResponse,
} from '@project/Types/Features/admin'
import type {
  EnrollmentDetail,
  EnrollmentListItem,
} from '@project/Types/Features/companyPic'

/**
 * In-memory copy of the Company PIC Candidate Enrollment mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface EnrollmentsDb {
  list: EnrollmentListItem[]
  details: Record<string, EnrollmentDetail>
}

let db: EnrollmentsDb | null = null

export const getEnrollmentsDb = (): EnrollmentsDb => {
  db ??= {
    list: structuredClone(
      (listJson as unknown as ListResponse<EnrollmentListItem>).data
    ),
    details: structuredClone(
      (
        detailJson as unknown as DetailResponse<
          Record<string, EnrollmentDetail>
        >
      ).data
    ),
  }
  return db
}
