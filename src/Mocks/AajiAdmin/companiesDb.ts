import companiesJson from '@project/Mocks/AajiAdmin/master.companies.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { Company } from '@project/Types/Features/masterData'

/**
 * In-memory copy of the Companies mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: Company[] | null = null

export const getCompaniesDb = (): Company[] => {
  db ??= structuredClone(
    (companiesJson as unknown as ListResponse<Company>).data
  )
  return db
}
