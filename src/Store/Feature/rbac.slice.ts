import {
  createAction,
  createSelector,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit'

import type { RootState } from '@project/Store/store'
import type { Permission, RbacState, Role } from '@project/Types/Features/rbac'

// ─── Reset action ─────────────────────────────────────────────────────────

export const resetRbacState = createAction('rbac/reset')

// ─── Initial State ────────────────────────────────────────────────────────

const initialState: RbacState = {
  roles: [],
  users: [],
  permissions: [],
  loading: false,
  error: null,
}

// ─── Slice ────────────────────────────────────────────────────────────────

const rbacSlice = createSlice({
  name: 'rbac',
  initialState,
  reducers: {
    setRoles(state, action: PayloadAction<Role[]>) {
      state.roles = action.payload
    },
    setUsers(state, action: PayloadAction<RbacState['users']>) {
      state.users = action.payload
    },
    setPermissions(state, action: PayloadAction<Permission[]>) {
      state.permissions = action.payload
    },
    addRole(state, action: PayloadAction<Role>) {
      state.roles.push(action.payload)
      state.roles = [...state.roles]
    },
    updateRole(state, action: PayloadAction<Role>) {
      const index = state.roles.findIndex((r) => r.id === action.payload.id)
      if (index !== -1) {
        state.roles[index] = action.payload
      }
    },
    deleteRole(state, action: PayloadAction<string>) {
      state.roles = state.roles.filter((r) => r.id !== action.payload)
    },
    addUser(state, action: PayloadAction<RbacState['users'][number]>) {
      state.users.push(action.payload)
    },
    updateUser(state, action: PayloadAction<RbacState['users'][number]>) {
      const index = state.users.findIndex((u) => u.id === action.payload.id)
      if (index !== -1) {
        state.users[index] = action.payload
      }
    },
    deleteUser(state, action: PayloadAction<string>) {
      state.users = state.users.filter((u) => u.id !== action.payload)
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(resetRbacState, () => initialState)
  },
})

// ─── Actions ──────────────────────────────────────────────────────────────

export const {
  setRoles,
  setUsers,
  setPermissions,
  addRole,
  updateRole,
  deleteRole,
  addUser,
  updateUser,
  deleteUser,
  setLoading,
  setError,
} = rbacSlice.actions

// ─── Selectors ────────────────────────────────────────────────────────────

const selectRbacState = (state: RootState): RbacState => state.rbac

export const selectRoles = createSelector(
  selectRbacState,
  (state) => state.roles
)

export const selectUsers = createSelector(
  selectRbacState,
  (state) => state.users
)

export const selectPermissions = createSelector(
  selectRbacState,
  (state) => state.permissions
)

export const selectRbacLoading = createSelector(
  selectRbacState,
  (state) => state.loading
)

export const selectRbacError = createSelector(
  selectRbacState,
  (state) => state.error
)

export const selectRoleById = (id: string) =>
  createSelector(selectRoles, (roles) => roles.find((r) => r.id === id))

export const selectUserById = (id: string) =>
  createSelector(selectUsers, (users) => users.find((u) => u.id === id))

export default rbacSlice
