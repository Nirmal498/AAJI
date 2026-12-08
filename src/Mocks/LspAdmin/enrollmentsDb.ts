import historyJson from '@project/Mocks/LspAdmin/lsp.enrollments.history.response.json'
import listJson from '@project/Mocks/LspAdmin/lsp.enrollments.list.response.json'
import type {
  DetailResponse,
  ListResponse,
} from '@project/Types/Features/admin'
import type {
  LspEnrollmentHistoryItem,
  LspEnrollmentRecord,
} from '@project/Types/Features/lsp'

/**
 * In-memory copy of the Enrollments mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface EnrollmentsDb {
  enrollments: LspEnrollmentRecord[]
  history: Record<string, LspEnrollmentHistoryItem[]>
}

let db: EnrollmentsDb | null = null

export const getEnrollmentsDb = (): EnrollmentsDb => {
  db ??= {
    enrollments: structuredClone(
      (listJson as unknown as ListResponse<LspEnrollmentRecord>).data
    ),
    history: structuredClone(
      (
        historyJson as unknown as DetailResponse<
          Record<string, LspEnrollmentHistoryItem[]>
        >
      ).data
    ),
  }
  return db
}
