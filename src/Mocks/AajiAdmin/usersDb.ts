import usersJson from '@project/Mocks/AajiAdmin/system.users.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { SystemUser } from '@project/Types/Features/systemAdmin'

/** Stored row. The company name is joined in when the row is read. */
export type UserRecord = Omit<SystemUser, 'companyName'>

/**
 * In-memory copy of the Users mock data. Holds every account except
 * assessors, whose records live in the Assessors master (`assessorsDb`).
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: UserRecord[] | null = null

export const getUsersDb = (): UserRecord[] => {
  db ??= structuredClone(
    (usersJson as unknown as ListResponse<SystemUser>).data
  ).map(({ id, name, email, role, companyId, status }) => ({
    id,
    name,
    email,
    role,
    companyId,
    status,
  }))
  return db
}

/**
 * Account status of each assessor, keyed by assessor id. The Assessors master
 * has no status field, so it is kept here. Missing means ACTIVE.
 */
let assessorStatusDb: Record<string, SystemUser['status']> | null = null

export const getAssessorStatusDb = (): Record<string, SystemUser['status']> => {
  assessorStatusDb ??= {}
  return assessorStatusDb
}
