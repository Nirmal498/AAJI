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
  ADMIN_ROLES: '/admin/roles',

  // Errors
  UNAUTHORIZED: '/unauthorized',
  NOT_FOUND: '*',

  // Agent Registration
  AGENT_REGISTRATION: '/agent/registration',
  AGENT_REGISTRATION_STATUS: '/agent/registration/status',
  AGENT_REGISTRATION_SUCCESS: '/agent/registration/success',
  AGENT_REGISTRATION_REJECTED: '/agent/registration/rejected',
} as const

export type AppPathType = (typeof AppPaths)[keyof typeof AppPaths]

/**
 * Maps each role to the page they land on after login.
 * Centralizing this means changing a default redirect is a one-line edit.
 *
 * Role-based landing pages:
 * - SUPER_ADMIN: Admin dashboard (full system access)
 * - ADMIN: Admin dashboard (AAJI administration)
 * - FINANCE: Finance dashboard (payment processing)
 * - LSP_ADMIN: Assessment management dashboard
 * - ASSESSOR: Assessment dashboard
 * - COMPANY_PIC: Company management dashboard
 * - AGENT: Agent registration and status dashboard
 */
export const ROLE_DEFAULT_PATHS: Record<AppRoleType, string> = {
  [AppRole.AGENT]: AppPaths.DASHBOARD, // Agent portal
  [AppRole.COMPANY_PIC]: AppPaths.DASHBOARD, // Company PIC dashboard (future)
  [AppRole.ADMIN]: AppPaths.ADMIN_DASHBOARD, // AAJI Admin dashboard
  [AppRole.FINANCE]: AppPaths.DASHBOARD, // Finance dashboard (future)
  [AppRole.LSP_ADMIN]: AppPaths.DASHBOARD, // LSP admin dashboard (future)
  [AppRole.ASSESSOR]: AppPaths.DASHBOARD, // Assessor dashboard (future)
  [AppRole.DIRECTOR]: AppPaths.ADMIN_DASHBOARD, // AAJI Director dashboard
}

export const getDefaultPathForRole = (role: AppRoleType | null): string =>
  role ? ROLE_DEFAULT_PATHS[role] : AppPaths.DASHBOARD
