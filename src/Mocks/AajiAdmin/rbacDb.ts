import matrixJson from '@project/Mocks/AajiAdmin/system.rbac.matrix.response.json'
import type { SystemRoleCode } from '@project/Types/Features/systemAdmin'

interface RbacMatrixFile {
  data: { grants: Record<string, SystemRoleCode[]> }
}

/**
 * In-memory copy of the role-permission grants.
 * Toggling a cell updates this copy so the UI reflects the change until a page
 * reload. Nothing is persisted.
 */
let db: Record<string, SystemRoleCode[]> | null = null

export const getRbacGrantsDb = (): Record<string, SystemRoleCode[]> => {
  db ??= structuredClone((matrixJson as RbacMatrixFile).data.grants)
  return db
}
