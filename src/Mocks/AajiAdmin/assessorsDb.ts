import assessorsJson from '@project/Mocks/AajiAdmin/master.assessors.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { Assessor } from '@project/Types/Features/masterData'

/** Stored row. The company name is joined in when the row is read. */
export type AssessorRecord = Omit<Assessor, 'companyName'>

/**
 * In-memory copy of the Assessors mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: AssessorRecord[] | null = null

export const getAssessorsDb = (): AssessorRecord[] => {
  db ??= structuredClone(
    (assessorsJson as unknown as ListResponse<Assessor>).data
  ).map(({ id, name, email, phone, companyId }) => ({
    id,
    name,
    email,
    phone,
    companyId,
  }))
  return db
}
