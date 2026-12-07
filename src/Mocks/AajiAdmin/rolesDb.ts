import rolesJson from '@project/Mocks/AajiAdmin/master.roles.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { Role } from '@project/Types/Features/masterData'

/** In-memory copy of the Roles mock data. Roles are read-only. */
let db: Role[] | null = null

export const getRolesDb = (): Role[] => {
  db ??= structuredClone((rolesJson as unknown as ListResponse<Role>).data)
  return db
}
