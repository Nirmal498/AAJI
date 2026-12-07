import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import {
  type AssessorRecord,
  getAssessorsDb,
} from '@project/Mocks/AajiAdmin/assessorsDb'
import { getCompaniesDb } from '@project/Mocks/AajiAdmin/companiesDb'
import { getConfigurationDb } from '@project/Mocks/AajiAdmin/configurationDb'
import {
  getActivityLogsDb,
  getAuditLogsDb,
} from '@project/Mocks/AajiAdmin/logsDb'
import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import { getPermissionsDb } from '@project/Mocks/AajiAdmin/permissionsDb'
import { getRbacGrantsDb } from '@project/Mocks/AajiAdmin/rbacDb'
import {
  getAssessorStatusDb,
  getUsersDb,
  type UserRecord,
} from '@project/Mocks/AajiAdmin/usersDb'
import masterDataApi from '@project/Store/Api/masterData.api'
import type { ListResponse } from '@project/Types/Features/admin'
import type {
  ActivityLogEntry,
  ActivityLogsQueryArgs,
  AuditLogEntry,
  AuditLogsQueryArgs,
  LogKind,
  LogUserOption,
} from '@project/Types/Features/logs'
import {
  type ConfigurationValues,
  isCompanyLinkedRole,
  isSystemRoleCode,
  type RbacMatrix,
  SYSTEM_ROLE_CODES,
  type SystemConfiguration,
  type SystemUser,
  type ToggleGrantArgs,
  type UpdateUserArgs,
  USER_STATUSES,
  type UsersQueryArgs,
  type UserValues,
} from '@project/Types/Features/systemAdmin'

// ─── Tags ─────────────────────────────────────────────────────────────────────

export type SystemAdminApiTagType =
  'User' | 'RbacMatrix' | 'AuditLog' | 'ActivityLog' | 'Configuration'

// ─── Replacement plan ─────────────────────────────────────────────────────────
//
// Every endpoint below uses `queryFn` over static JSON. When the real API is
// ready, change ONE endpoint at a time from `queryFn` to:
//
//   query: (args) => ({ url: '/admin/system/users', params: args })
//
// and point `baseQuery` at the platform API with the bearer token.
// Components, hooks, tags and response shapes stay the same.

const baseQuery = fetchBaseQuery({ baseUrl: '' })

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const isBlank = (value: string): boolean => value.trim() === ''

const isValidUser = (values: UserValues): boolean =>
  !isBlank(values.name) &&
  EMAIL_PATTERN.test(values.email.trim()) &&
  isSystemRoleCode(values.role) &&
  USER_STATUSES.includes(values.status) &&
  (!isCompanyLinkedRole(values.role) ||
    getCompaniesDb().some((company) => company.id === values.companyId))

/** Company is kept only for the roles that belong to a company. */
const cleanUser = (values: UserValues): Omit<UserRecord, 'id'> => ({
  name: values.name.trim(),
  email: values.email.trim(),
  role: values.role,
  companyId: isCompanyLinkedRole(values.role) ? values.companyId : null,
  status: values.status,
})

const companyNameOf = (companyId: string | null): string | null =>
  getCompaniesDb().find((company) => company.id === companyId)?.name ?? null

const withCompanyName = (row: UserRecord): SystemUser => ({
  ...row,
  companyName: companyNameOf(row.companyId),
})

/** An Assessors master record shown as a user account. */
const assessorToUser = (row: AssessorRecord): SystemUser => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: 'ASSESSOR',
  companyId: row.companyId,
  companyName: companyNameOf(row.companyId),
  status: getAssessorStatusDb()[row.id] ?? 'ACTIVE',
})

/** Every account: the users store plus the assessors from the master data. */
const allUsers = (): SystemUser[] => [
  ...getUsersDb().map(withCompanyName),
  ...getAssessorsDb().map(assessorToUser),
]

const findUser = (id: string): SystemUser | undefined =>
  allUsers().find((user) => user.id === id)

/**
 * Assessor accounts are written to the Assessors master, so that list must
 * reload too. The two APIs are separate slices, so tags do not cross.
 */
const refreshAssessors = async (
  dispatch: (action: unknown) => unknown,
  queryFulfilled: Promise<{ data: SystemUser }>
): Promise<void> => {
  try {
    const { data } = await queryFulfilled
    if (data.role === 'ASSESSOR') {
      dispatch(
        masterDataApi.util.invalidateTags([
          { type: 'Assessor', id: 'LIST' },
          { type: 'Assessor', id: data.id },
        ])
      )
    }
  } catch {
    // The mutation failed: nothing changed
  }
}

interface LogDayRange {
  dateFrom?: string | undefined
  dateTo?: string | undefined
}

/** Date range on the entry day (yyyy-mm-dd), both ends inclusive. */
const inDayRange = (timestamp: string, args: LogDayRange): boolean => {
  const day = timestamp.slice(0, 10)
  return (
    (!args.dateFrom || day >= args.dateFrom) &&
    (!args.dateTo || day <= args.dateTo)
  )
}

const systemAdminApi = createApi({
  reducerPath: 'systemAdminApi',
  baseQuery,
  tagTypes: [
    'User',
    'RbacMatrix',
    'AuditLog',
    'ActivityLog',
    'Configuration',
  ] satisfies SystemAdminApiTagType[],
  keepUnusedDataFor: 60,
  refetchOnFocus: false,
  refetchOnReconnect: true,

  endpoints: (builder) => ({
    // ── Users ────────────────────────────────────────────────────────────────

    getSystemUsers: builder.query<ListResponse<SystemUser>, UsersQueryArgs>({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(allUsers(), args, {
          searchFields: (row) => [row.name, row.email, row.companyName],
          sorters: {
            name: (row) => row.name,
            email: (row) => row.email,
            role: (row) => row.role,
            companyName: (row) => row.companyName,
            status: (row) => row.status,
          },
          predicate: (row) =>
            (!args.role || row.role === args.role) &&
            (!args.status || row.status === args.status),
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'User', id: 'LIST' }],
      // Assessors can also change in Master Data, a different API slice
      keepUnusedDataFor: 0,
    }),

    getSystemUser: builder.query<SystemUser, string>({
      queryFn: async (id) => {
        await mockDelay()
        const user = findUser(id)
        return user
          ? { data: structuredClone(user) }
          : mockError(404, 'userNotFound', 'User not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
      keepUnusedDataFor: 0,
    }),

    createSystemUser: builder.mutation<SystemUser, UserValues>({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidUser(values)) {
          return mockError(
            400,
            'userRequiredMissing',
            'Required fields are missing.'
          )
        }
        const clean = cleanUser(values)
        if (clean.role === 'ASSESSOR') {
          // Phone is not part of the user form; it is completed in Master Data
          const assessor: AssessorRecord = {
            id: `asr-${String(Date.now())}`,
            name: clean.name,
            email: clean.email,
            phone: '',
            companyId: clean.companyId ?? '',
          }
          getAssessorsDb().unshift(assessor)
          getAssessorStatusDb()[assessor.id] = clean.status
          return { data: structuredClone(assessorToUser(assessor)) }
        }
        const user: UserRecord = { ...clean, id: `usr-${String(Date.now())}` }
        getUsersDb().unshift(user)
        return { data: structuredClone(withCompanyName(user)) }
      },
      invalidatesTags: [{ type: 'User', id: 'LIST' }],
      async onQueryStarted(_values, { dispatch, queryFulfilled }) {
        await refreshAssessors(dispatch, queryFulfilled)
      },
    }),

    updateSystemUser: builder.mutation<SystemUser, UpdateUserArgs>({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const existing = findUser(id)
        if (!existing) return mockError(404, 'userNotFound', 'User not found.')
        if (!isValidUser(values)) {
          return mockError(
            400,
            'userRequiredMissing',
            'Required fields are missing.'
          )
        }
        // Assessor accounts are Assessors master records, other accounts are not
        if ((existing.role === 'ASSESSOR') !== (values.role === 'ASSESSOR')) {
          return mockError(
            400,
            'userRoleChangeNotAllowed',
            'The role cannot be changed to or from Assessor.'
          )
        }
        const clean = cleanUser(values)
        if (existing.role === 'ASSESSOR') {
          const assessor = getAssessorsDb().find((item) => item.id === id)
          if (!assessor) {
            return mockError(404, 'userNotFound', 'User not found.')
          }
          Object.assign(assessor, {
            name: clean.name,
            email: clean.email,
            companyId: clean.companyId ?? '',
          })
          getAssessorStatusDb()[id] = clean.status
          return { data: structuredClone(assessorToUser(assessor)) }
        }
        const user = getUsersDb().find((item) => item.id === id)
        if (!user) return mockError(404, 'userNotFound', 'User not found.')
        Object.assign(user, clean)
        return { data: structuredClone(withCompanyName(user)) }
      },
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        await refreshAssessors(dispatch, queryFulfilled)
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'User', id: 'LIST' },
        { type: 'User', id },
      ],
    }),

    // ── Audit Logs and Activity Logs (read-only) ─────────────────────────────

    getAuditLogs: builder.query<
      ListResponse<AuditLogEntry>,
      AuditLogsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getAuditLogsDb(), args, {
          searchFields: (row) => [
            row.userName,
            row.entityId,
            row.oldValue,
            row.newValue,
          ],
          sorters: {
            timestamp: (row) => row.timestamp,
            userName: (row) => row.userName,
            role: (row) => row.role,
            action: (row) => row.action,
            entityType: (row) => row.entityType,
            entityId: (row) => row.entityId,
          },
          predicate: (row) =>
            inDayRange(row.timestamp, args) &&
            (!args.userId || row.userId === args.userId) &&
            (!args.role || row.role === args.role) &&
            (!args.action || row.action === args.action) &&
            (!args.entityType || row.entityType === args.entityType),
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'AuditLog', id: 'LIST' }],
    }),

    getActivityLogs: builder.query<
      ListResponse<ActivityLogEntry>,
      ActivityLogsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getActivityLogsDb(), args, {
          searchFields: (row) => [row.userName, row.ipAddress],
          sorters: {
            timestamp: (row) => row.timestamp,
            userName: (row) => row.userName,
            role: (row) => row.role,
            activity: (row) => row.activity,
            module: (row) => row.module,
            ipAddress: (row) => row.ipAddress,
          },
          predicate: (row) =>
            inDayRange(row.timestamp, args) &&
            (!args.userId || row.userId === args.userId) &&
            (!args.module || row.module === args.module),
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'ActivityLog', id: 'LIST' }],
    }),

    /** Users that appear in a log, for the User filter. */
    getLogUsers: builder.query<LogUserOption[], LogKind>({
      queryFn: async (kind) => {
        await mockDelay()
        const rows = kind === 'audit' ? getAuditLogsDb() : getActivityLogsDb()
        const byId = new Map<string, LogUserOption>()
        for (const { userId, userName } of rows) {
          byId.set(userId, { userId, userName })
        }
        const users = [...byId.values()].sort((a, b) =>
          a.userName.localeCompare(b.userName)
        )
        return { data: users }
      },
    }),

    // ── System Configuration ─────────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    getSystemConfiguration: builder.query<SystemConfiguration, void>({
      queryFn: async () => {
        await mockDelay()
        return { data: structuredClone(getConfigurationDb()) }
      },
      providesTags: [{ type: 'Configuration', id: 'ALL' }],
      keepUnusedDataFor: 0,
    }),

    updateSystemConfiguration: builder.mutation<
      SystemConfiguration,
      ConfigurationValues
    >({
      queryFn: async (values) => {
        await mockDelay()
        const config = getConfigurationDb()
        const settings = config.groups.flatMap((group) => group.settings)
        const isValid = settings.every((setting) => {
          const value = values[setting.key]
          switch (setting.type) {
            case 'boolean':
              return typeof value === 'boolean'
            case 'number':
              return (
                typeof value === 'number' &&
                Number.isInteger(value) &&
                value >= (setting.min ?? -Infinity) &&
                value <= (setting.max ?? Infinity)
              )
            case 'select':
              return (
                typeof value === 'string' &&
                (setting.options ?? []).includes(value)
              )
            case 'email':
              return (
                typeof value === 'string' && EMAIL_PATTERN.test(value.trim())
              )
            default:
              return typeof value === 'string' && !isBlank(value)
          }
        })
        if (!isValid) {
          return mockError(
            400,
            'configurationInvalid',
            'One or more settings are invalid.'
          )
        }
        for (const setting of settings) {
          const value = values[setting.key]
          if (value !== undefined) {
            setting.value = typeof value === 'string' ? value.trim() : value
          }
        }
        return { data: structuredClone(config) }
      },
      invalidatesTags: [{ type: 'Configuration', id: 'ALL' }],
    }),

    // ── Role-Based Access Control ────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    getRbacMatrix: builder.query<RbacMatrix, void>({
      queryFn: async () => {
        await mockDelay()
        // Rows come from the Permissions master, columns are the seven roles.
        const matrix: RbacMatrix = {
          roles: [...SYSTEM_ROLE_CODES],
          permissions: getPermissionsDb(),
          grants: getRbacGrantsDb(),
        }
        return { data: structuredClone(matrix) }
      },
      providesTags: [{ type: 'RbacMatrix', id: 'MATRIX' }],
    }),

    toggleRbacGrant: builder.mutation<ToggleGrantArgs, ToggleGrantArgs>({
      queryFn: async (args) => {
        await mockDelay()
        const { permissionId, role, granted } = args
        if (!getPermissionsDb().some((item) => item.id === permissionId)) {
          return mockError(404, 'permissionNotFound', 'Permission not found.')
        }
        const grants = getRbacGrantsDb()
        const current = grants[permissionId] ?? []
        const rest = current.filter((code) => code !== role)
        grants[permissionId] = granted ? [...rest, role] : rest
        return { data: args }
      },
      // The matrix is updated in place so a toggle does not reload the table.
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          systemAdminApi.util.updateQueryData(
            'getRbacMatrix',
            undefined,
            (draft) => {
              const rest = (draft.grants[args.permissionId] ?? []).filter(
                (code) => code !== args.role
              )
              draft.grants[args.permissionId] = args.granted
                ? [...rest, args.role]
                : rest
            }
          )
        )
        try {
          await queryFulfilled
        } catch {
          patch.undo()
        }
      },
    }),
  }),
})

export const {
  useGetSystemUsersQuery,
  useGetSystemUserQuery,
  useCreateSystemUserMutation,
  useUpdateSystemUserMutation,
  useGetAuditLogsQuery,
  useGetActivityLogsQuery,
  useGetLogUsersQuery,
  useGetRbacMatrixQuery,
  useToggleRbacGrantMutation,
  useGetSystemConfigurationQuery,
  useUpdateSystemConfigurationMutation,
} = systemAdminApi

export default systemAdminApi
