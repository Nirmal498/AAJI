import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import type { Permission, Role } from '@project/Types/Features/rbac'
import type { RbacUser } from '@project/Types/Features/rbac'

// ─── Tag types ────────────────────────────────────────────────────────────

export type RbacApiTagType = 'RbacRole' | 'RbacUser' | 'RbacPermission'

// ─── Mock delay ───────────────────────────────────────────────────────────

const mockDelay = (ms = 600): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

// ─── Base query (required by RTK Query — queryFn handles all calls) ───────

const baseQuery = fetchBaseQuery({ baseUrl: '' })

// ─── API slice ────────────────────────────────────────────────────────────

const rbacApi = createApi({
  reducerPath: 'rbacApi',
  baseQuery,

  tagTypes: [
    'RbacRole',
    'RbacUser',
    'RbacPermission',
  ] satisfies RbacApiTagType[],

  keepUnusedDataFor: 60,

  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: true,

  endpoints: (builder) => ({
    // ── Roles ──────────────────────────────────────────────────────────

    getRoles: builder.query<Role[], undefined>({
      queryFn: async () => {
        await mockDelay(500)
        return { data: [] }
      },
      providesTags: ['RbacRole'],
    }),

    createRole: builder.mutation<Role, Omit<Role, 'id'>>({
      queryFn: async (roleData, { dispatch }) => {
        await mockDelay(600)

        const newRole: Role = {
          ...roleData,
          id: `role-${String(Date.now())}`,
          memberCount: 0,
          isSystem: false,
        }

        const { addRole } = await import('../Feature/rbac.slice')
        dispatch(addRole(newRole))

        return { data: newRole }
      },
      invalidatesTags: ['RbacRole'],
    }),

    updateRole: builder.mutation<Role, Role>({
      queryFn: async (roleData, { dispatch }) => {
        await mockDelay(600)

        const { updateRole } = await import('../Feature/rbac.slice')
        dispatch(updateRole(roleData))

        return { data: roleData }
      },
      invalidatesTags: ['RbacRole'],
    }),

    deleteRole: builder.mutation<{ id: string }, string>({
      queryFn: async (id, { dispatch }) => {
        await mockDelay(500)

        const { deleteRole } = await import('../Feature/rbac.slice')
        dispatch(deleteRole(id))

        return { data: { id } }
      },
      invalidatesTags: ['RbacRole'],
    }),

    // ── Users ──────────────────────────────────────────────────────────

    getUsers: builder.query<RbacUser[], undefined>({
      queryFn: async () => {
        await mockDelay(500)
        return { data: [] }
      },
      providesTags: ['RbacUser'],
    }),

    createUser: builder.mutation<RbacUser, Omit<RbacUser, 'id'>>({
      queryFn: async (userData, { dispatch }) => {
        await mockDelay(600)

        const newUser: RbacUser = {
          ...userData,
          id: `user-${String(Date.now())}`,
          createdAt: new Date().toISOString(),
        }

        const { addUser } = await import('../Feature/rbac.slice')
        dispatch(addUser(newUser))

        return { data: newUser }
      },
      invalidatesTags: ['RbacUser'],
    }),

    updateUser: builder.mutation<RbacUser, RbacUser>({
      queryFn: async (userData, { dispatch }) => {
        await mockDelay(600)

        const { updateUser } = await import('../Feature/rbac.slice')
        dispatch(updateUser(userData))

        return { data: userData }
      },
      invalidatesTags: ['RbacUser'],
    }),

    deleteUser: builder.mutation<{ id: string }, string>({
      queryFn: async (id, { dispatch }) => {
        await mockDelay(500)

        const { deleteUser } = await import('../Feature/rbac.slice')
        dispatch(deleteUser(id))

        return { data: { id } }
      },
      invalidatesTags: ['RbacUser'],
    }),

    // ── Permissions ────────────────────────────────────────────────────

    getPermissions: builder.query<Permission[], undefined>({
      queryFn: async () => {
        await mockDelay(500)
        return { data: [] }
      },
      providesTags: ['RbacPermission'],
    }),
  }),
})

// ─── Hooks ────────────────────────────────────────────────────────────────

export const {
  useGetRolesQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetPermissionsQuery,
} = rbacApi

export default rbacApi
