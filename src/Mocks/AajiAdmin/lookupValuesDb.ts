import lookupValuesJson from '@project/Mocks/AajiAdmin/master.lookup-values.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { LookupValue } from '@project/Types/Features/masterData'

/**
 * In-memory copy of the Lookup Values mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: LookupValue[] | null = null

export const getLookupValuesDb = (): LookupValue[] => {
  // The mock file still carries a `code` per row, which the product dropped,
  // and no status, so every seeded row starts active.
  db ??= (
    lookupValuesJson as unknown as ListResponse<Omit<LookupValue, 'status'>>
  ).data.map(({ id, type, label }) => ({ id, type, label, status: 'ACTIVE' }))
  return db
}
