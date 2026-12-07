import type { ListQueryArgs } from '@project/Types/Features/admin'
import type { Permission } from '@project/Types/Features/masterData'

/**
 * Module 18, System Administration: User Management and Role-Based Access
 * Control. The SOW lists both by name only, so every field and status below is
 * a [Prototype placeholder] taken from ADMIN-PANEL-PROTOTYPE.md section 10.
 */

// ─── Roles ────────────────────────────────────────────────────────────────────

/**
 * Platform roles handled in User Management and the RBAC matrix. Translated
 * with `roles.<code>`. Agent is not part of this module: agents sign up through
 * the public registration. Assessor accounts are the same records as
 * Master Data > Assessors, so an assessor added on either screen shows on both.
 */
export const SYSTEM_ROLE_CODES = [
  'COMPANY_PIC',
  'ADMIN',
  'FINANCE',
  'LSP_ADMIN',
  'ASSESSOR',
  'DIRECTOR',
] as const

export type SystemRoleCode = (typeof SYSTEM_ROLE_CODES)[number]

export const isSystemRoleCode = (role: string): role is SystemRoleCode =>
  (SYSTEM_ROLE_CODES as readonly string[]).includes(role)

/** Roles whose users must belong to a company. */
export const COMPANY_LINKED_ROLES: readonly SystemRoleCode[] = [
  'COMPANY_PIC',
  'ASSESSOR',
]

export const isCompanyLinkedRole = (role: string): boolean =>
  (COMPANY_LINKED_ROLES as readonly string[]).includes(role)

// ─── Users ────────────────────────────────────────────────────────────────────

/** [Prototype placeholder] The SOW does not name the user statuses. */
export const USER_STATUSES = ['ACTIVE', 'INACTIVE'] as const

export type UserStatus = (typeof USER_STATUSES)[number]

export interface SystemUser {
  id: string
  name: string
  email: string
  role: SystemRoleCode
  /** Only for Company PIC and Assessor users */
  companyId: string | null
  /** Joined from the Companies master, read-only */
  companyName: string | null
  status: UserStatus
}

/** Editable values of a user. `companyId` is '' when the user has no company. */
export interface UserValues {
  name: string
  email: string
  role: SystemRoleCode
  companyId: string
  status: UserStatus
}

export interface UsersQueryArgs extends ListQueryArgs {
  role?: SystemRoleCode
  status?: UserStatus
}

export interface UpdateUserArgs {
  id: string
  values: UserValues
}

// ─── RBAC matrix ──────────────────────────────────────────────────────────────

/**
 * Permission-by-role matrix. `grants` maps a permission id to the role codes
 * that hold it. Roles and permissions come from the Roles and Permissions
 * master data.
 */
export interface RbacMatrix {
  roles: SystemRoleCode[]
  permissions: Permission[]
  grants: Record<string, SystemRoleCode[]>
}

export interface ToggleGrantArgs {
  permissionId: string
  role: SystemRoleCode
  granted: boolean
}

// ─── System Configuration ─────────────────────────────────────────────────────

/**
 * The SOW names no settings, so the groups and keys are prototype
 * placeholders. Labels are translated from the setting `key`.
 */
export type ConfigurationValue = string | number | boolean

export type ConfigurationSettingType =
  'text' | 'email' | 'number' | 'boolean' | 'select'

export interface ConfigurationSetting {
  key: string
  type: ConfigurationSettingType
  value: ConfigurationValue
  /** Allowed values of a `select` setting */
  options?: string[]
  /** Bounds of a `number` setting */
  min?: number
  max?: number
}

export interface ConfigurationGroup {
  id: string
  settings: ConfigurationSetting[]
}

export interface SystemConfiguration {
  groups: ConfigurationGroup[]
}

/** Saved values by setting key. */
export type ConfigurationValues = Record<string, ConfigurationValue>
