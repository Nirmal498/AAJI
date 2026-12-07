import type { ListQueryArgs } from '@project/Types/Features/admin'
import type { SystemRoleCode } from '@project/Types/Features/systemAdmin'

/**
 * Module 18, System Administration: Audit Logs and Activity Logs.
 * The SOW lists both by name only. Columns, filters and every code below are
 * [Prototype placeholders] taken from ADMIN-PANEL-PROTOTYPE.md sections 10.3
 * and 10.4. Entries are read-only.
 *
 * Log data must never hold ID documents, selfies, biometric data or
 * credentials (SOW non-functional rule).
 */

/** The user who caused the entry. Agents appear because they submit data. */
export type LogRoleCode = SystemRoleCode | 'AGENT'

export const LOG_ROLE_CODES: readonly LogRoleCode[] = [
  'AGENT',
  'COMPANY_PIC',
  'ADMIN',
  'FINANCE',
  'LSP_ADMIN',
  'ASSESSOR',
  'DIRECTOR',
]

// ─── Audit logs ───────────────────────────────────────────────────────────────

/** Covers the audit history the SOW names: classification, registration, documents, approvals, financial and assessment records. */
export const AUDIT_ACTIONS = [
  'REGISTRATION_SUBMITTED',
  'CLASSIFICATION_ASSIGNED',
  'DOCUMENT_UPLOADED',
  'PIC_APPROVED',
  'ADMIN_APPROVED',
  'ADMIN_REJECTED',
  'ADMIN_RETURNED',
  'PAYMENT_STATUS_UPDATED',
  'DEPOSIT_VERIFIED',
  'ELIGIBILITY_CONFIRMED',
  'INVOICE_PROCESSED',
  'ASSESSMENT_RESULT_RECORDED',
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export const AUDIT_ENTITY_TYPES = [
  'REGISTRATION',
  'CLASSIFICATION',
  'DOCUMENT',
  'APPROVAL',
  'PAYMENT',
  'ELIGIBILITY',
  'INVOICE',
  'ASSESSMENT',
] as const

export type AuditEntityType = (typeof AUDIT_ENTITY_TYPES)[number]

export interface AuditLogEntry {
  id: string
  /** ISO 8601 */
  timestamp: string
  userId: string
  userName: string
  role: LogRoleCode
  action: AuditAction
  entityType: AuditEntityType
  entityId: string
  oldValue: string | null
  newValue: string | null
}

// ─── Activity logs ────────────────────────────────────────────────────────────

/** The SOW gives "login, view, export" as examples. */
export const ACTIVITY_TYPES = ['LOGIN', 'VIEW', 'EXPORT'] as const

export type ActivityType = (typeof ACTIVITY_TYPES)[number]

/** [Prototype placeholder] Areas of the admin panel. */
export const ACTIVITY_MODULES = [
  'AUTHENTICATION',
  'DASHBOARD',
  'AGENT_APPROVALS',
  'ELIGIBILITY',
  'REPORTS',
  'MASTER_DATA',
  'SYSTEM_ADMINISTRATION',
] as const

export type ActivityModule = (typeof ACTIVITY_MODULES)[number]

export interface ActivityLogEntry {
  id: string
  /** ISO 8601 */
  timestamp: string
  userId: string
  userName: string
  role: LogRoleCode
  activity: ActivityType
  module: ActivityModule
  ipAddress: string
}

// ─── Queries ──────────────────────────────────────────────────────────────────

interface LogQueryArgs extends ListQueryArgs {
  /** ISO date (yyyy-mm-dd), inclusive */
  dateFrom?: string
  /** ISO date (yyyy-mm-dd), inclusive */
  dateTo?: string
  /** User id */
  userId?: string
}

export interface AuditLogsQueryArgs extends LogQueryArgs {
  role?: LogRoleCode
  action?: AuditAction
  entityType?: AuditEntityType
}

export interface ActivityLogsQueryArgs extends LogQueryArgs {
  module?: ActivityModule
}

/** Distinct users found in a log, for the User filter. */
export interface LogUserOption {
  userId: string
  userName: string
}

export type LogKind = 'audit' | 'activity'

export const isLogRoleCode = (role: string): role is LogRoleCode =>
  (LOG_ROLE_CODES as readonly string[]).includes(role)
