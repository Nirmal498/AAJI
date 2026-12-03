import { AppRole, type AppRoleType } from '@project/Types/Features/auth'

/**
 * All application paths in one place.
 * Never hardcode URL strings in components — always import from here.
 * This makes refactoring paths a one-line change.
 */
export const AppPaths = {
  // Public
  LOGIN: '/login',

  // Shared (all authenticated roles)
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',

  // Admin + Super Admin
  ADMIN: '/admin',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',

  // Manager
  MANAGER: '/manager',
  MANAGER_DASHBOARD: '/manager/dashboard',
  MANAGER_REPORTS: '/manager/reports',

  // Errors
  UNAUTHORIZED: '/unauthorized',
  NOT_FOUND: '*',
} as const

export type AppPathType = (typeof AppPaths)[keyof typeof AppPaths]

/**
 * Maps each role to the page they land on after login.
 * Centralizing this means changing a default redirect is a one-line edit.
 */
export const ROLE_DEFAULT_PATHS: Record<AppRoleType, string> = {
  [AppRole.SUPER_ADMIN]: AppPaths.ADMIN_DASHBOARD,
  [AppRole.ADMIN]: AppPaths.ADMIN_DASHBOARD,
  [AppRole.MANAGER]: AppPaths.MANAGER_DASHBOARD,
  [AppRole.USER]: AppPaths.DASHBOARD,
}

export const getDefaultPathForRole = (role: AppRoleType | null): string =>
  role ? ROLE_DEFAULT_PATHS[role] : AppPaths.DASHBOARD
