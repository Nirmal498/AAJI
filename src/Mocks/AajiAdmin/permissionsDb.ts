import permissionsJson from '@project/Mocks/AajiAdmin/master.permissions.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { Permission } from '@project/Types/Features/masterData'

/**
 * In-memory copy of the Permissions mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: Permission[] | null = null

export const getPermissionsDb = (): Permission[] => {
  db ??= structuredClone(
    (permissionsJson as unknown as ListResponse<Permission>).data
  )
  return db
}
