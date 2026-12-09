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

  // AAJI Admin panel (Modules 3, 6, 17, 18)
  ADMIN_AGENT_APPROVALS: '/admin/agent-approvals',
  ADMIN_AGENT_APPROVAL_DETAIL: '/admin/agent-approvals/:id',
  ADMIN_ELIGIBILITY: '/admin/eligibility',
  ADMIN_ELIGIBILITY_DETAIL: '/admin/eligibility/:id',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_REPORT_VIEW: '/admin/reports/:reportKey',
  ADMIN_MASTER_COMPANIES: '/admin/master/companies',
  ADMIN_MASTER_COMPANY_NEW: '/admin/master/companies/new',
  ADMIN_MASTER_COMPANY_DETAIL: '/admin/master/companies/:id',
  ADMIN_MASTER_COMPANY_EDIT: '/admin/master/companies/:id/edit',
  ADMIN_MASTER_ASSESSORS: '/admin/master/assessors',
  ADMIN_MASTER_ASSESSOR_NEW: '/admin/master/assessors/new',
  ADMIN_MASTER_ASSESSOR_DETAIL: '/admin/master/assessors/:id',
  ADMIN_MASTER_ASSESSOR_EDIT: '/admin/master/assessors/:id/edit',
  ADMIN_MASTER_ASSESSMENT_CENTERS: '/admin/master/assessment-centers',
  ADMIN_MASTER_ASSESSMENT_CENTER_NEW: '/admin/master/assessment-centers/new',
  ADMIN_MASTER_ASSESSMENT_CENTER_DETAIL: '/admin/master/assessment-centers/:id',
  ADMIN_MASTER_ASSESSMENT_CENTER_EDIT:
    '/admin/master/assessment-centers/:id/edit',
  ADMIN_MASTER_CERTIFICATION_SCHEMES: '/admin/master/certification-schemes',
  ADMIN_MASTER_CERTIFICATION_SCHEME_NEW:
    '/admin/master/certification-schemes/new',
  ADMIN_MASTER_CERTIFICATION_SCHEME_DETAIL:
    '/admin/master/certification-schemes/:id',
  ADMIN_MASTER_CERTIFICATION_SCHEME_EDIT:
    '/admin/master/certification-schemes/:id/edit',
  ADMIN_MASTER_COMPETENCY_LEVELS: '/admin/master/competency-levels',
  ADMIN_MASTER_COMPETENCY_LEVEL_NEW: '/admin/master/competency-levels/new',
  ADMIN_MASTER_COMPETENCY_LEVEL_DETAIL: '/admin/master/competency-levels/:id',
  ADMIN_MASTER_COMPETENCY_LEVEL_EDIT:
    '/admin/master/competency-levels/:id/edit',
  ADMIN_MASTER_ROLES: '/admin/master/roles',
  ADMIN_MASTER_PERMISSIONS: '/admin/master/permissions',
  ADMIN_MASTER_PERMISSION_NEW: '/admin/master/permissions/new',
  ADMIN_MASTER_PERMISSION_DETAIL: '/admin/master/permissions/:id',
  ADMIN_MASTER_PERMISSION_EDIT: '/admin/master/permissions/:id/edit',
  ADMIN_MASTER_NOTIFICATION_TEMPLATES: '/admin/master/notification-templates',
  ADMIN_MASTER_NOTIFICATION_TEMPLATE_NEW:
    '/admin/master/notification-templates/new',
  ADMIN_MASTER_NOTIFICATION_TEMPLATE_DETAIL:
    '/admin/master/notification-templates/:id',
  ADMIN_MASTER_NOTIFICATION_TEMPLATE_EDIT:
    '/admin/master/notification-templates/:id/edit',
  ADMIN_MASTER_EMAIL_TEMPLATES: '/admin/master/email-templates',
  ADMIN_MASTER_EMAIL_TEMPLATE_NEW: '/admin/master/email-templates/new',
  ADMIN_MASTER_EMAIL_TEMPLATE_DETAIL: '/admin/master/email-templates/:id',
  ADMIN_MASTER_EMAIL_TEMPLATE_EDIT: '/admin/master/email-templates/:id/edit',
  ADMIN_MASTER_LOOKUP_VALUES: '/admin/master/lookup-values',
  ADMIN_MASTER_LOOKUP_VALUE_NEW: '/admin/master/lookup-values/new',
  ADMIN_MASTER_LOOKUP_VALUE_DETAIL: '/admin/master/lookup-values/:id',
  ADMIN_MASTER_LOOKUP_VALUE_EDIT: '/admin/master/lookup-values/:id/edit',
  ADMIN_SYSTEM_USERS: '/admin/system/users',
  ADMIN_SYSTEM_USER_NEW: '/admin/system/users/new',
  ADMIN_SYSTEM_USER_DETAIL: '/admin/system/users/:id',
  ADMIN_SYSTEM_USER_EDIT: '/admin/system/users/:id/edit',
  ADMIN_SYSTEM_RBAC: '/admin/system/rbac',
  ADMIN_SYSTEM_AUDIT_LOGS: '/admin/system/audit-logs',
  ADMIN_SYSTEM_ACTIVITY_LOGS: '/admin/system/activity-logs',
  ADMIN_SYSTEM_CONFIGURATION: '/admin/system/configuration',

  // Company PIC panel (Module 2, 4, 8)
  COMPANY_PIC: '/company-pic',
  COMPANY_PIC_DASHBOARD: '/company-pic/dashboard',
  COMPANY_PIC_AGENT_APPROVALS: '/company-pic/agent-approvals',
  COMPANY_PIC_AGENT_APPROVAL_DETAIL: '/company-pic/agent-approvals/:id',
  COMPANY_PIC_SCHEME_ASSIGNMENT: '/company-pic/scheme-assignment',
  COMPANY_PIC_SCHEME_ASSIGNMENT_DETAIL: '/company-pic/scheme-assignment/:id',
  COMPANY_PIC_DEPOSIT_MANAGEMENT: '/company-pic/deposit-management',
  COMPANY_PIC_DEPOSIT_NEW: '/company-pic/deposit-management/new',
  COMPANY_PIC_DEPOSIT_DETAIL: '/company-pic/deposit-management/:id',
  COMPANY_PIC_DEPOSIT_RESUBMIT: '/company-pic/deposit-management/:id/resubmit',
  COMPANY_PIC_INVOICE_DETAIL: '/company-pic/deposit-management/invoices/:id',
  COMPANY_PIC_CANDIDATE_ENROLLMENT: '/company-pic/candidate-enrollment',
  COMPANY_PIC_CANDIDATE_ENROLLMENT_NEW: '/company-pic/candidate-enrollment/new',
  COMPANY_PIC_CANDIDATE_ENROLLMENT_DETAIL:
    '/company-pic/candidate-enrollment/:id',
  COMPANY_PIC_CANDIDATE_ENROLLMENT_TRANSFER:
    '/company-pic/candidate-enrollment/:id/transfer',
  COMPANY_PIC_NOTIFICATIONS: '/company-pic/notifications',
  COMPANY_PIC_REPORTS: '/company-pic/reports',
  COMPANY_PIC_REPORT_VIEW: '/company-pic/reports/:reportKey',

  // AAJI Finance panel (Module 5)
  FINANCE: '/finance',
  FINANCE_DASHBOARD: '/finance/dashboard',
  FINANCE_DEPOSIT_VERIFICATION: '/finance/deposit-verification',
  FINANCE_DEPOSIT_DETAIL: '/finance/deposit-verification/:id',
  FINANCE_DEDUCTIONS: '/finance/fee-deductions',
  FINANCE_DEDUCTION_NEW: '/finance/fee-deductions/new',
  FINANCE_DEDUCTION_DETAIL: '/finance/fee-deductions/:id',
  FINANCE_INVOICES: '/finance/invoices',
  FINANCE_INVOICE_DETAIL: '/finance/invoices/:id',
  FINANCE_INVOICE_EDIT: '/finance/invoices/:id/edit',
  FINANCE_REPORTS: '/finance/reports',

  // LSP Admin panel (Modules 7 to 17)
  LSP: '/lsp',
  LSP_DASHBOARD: '/lsp/dashboard',
  LSP_SCHEDULES: '/lsp/schedules',
  LSP_SCHEDULE_CALENDAR: '/lsp/schedules/calendar',
  LSP_SCHEDULE_NEW: '/lsp/schedules/new',
  LSP_SCHEDULE_DETAIL: '/lsp/schedules/:id',
  LSP_SCHEDULE_EDIT: '/lsp/schedules/:id/edit',
  LSP_ENROLLMENTS: '/lsp/enrollments',
  LSP_APL_VERIFICATIONS: '/lsp/apl-verifications',
  LSP_APL_VERIFICATION_DETAIL: '/lsp/apl-verifications/:id',
  LSP_CANDIDATES: '/lsp/candidates',
  LSP_CANDIDATE_DETAIL: '/lsp/candidates/:id',
  LSP_CERTIFICATES: '/lsp/certificates',
  LSP_NOTIFICATIONS: '/lsp/notifications',
  LSP_REPORTS: '/lsp/reports',
  LSP_REPORT_VIEW: '/lsp/reports/:reportKey',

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
  [AppRole.COMPANY_PIC]: AppPaths.COMPANY_PIC_DASHBOARD, // Company PIC dashboard
  [AppRole.ADMIN]: AppPaths.ADMIN_DASHBOARD, // AAJI Admin dashboard
  [AppRole.FINANCE]: AppPaths.FINANCE_DASHBOARD, // Finance dashboard (payment processing)
  [AppRole.LSP_ADMIN]: AppPaths.LSP_DASHBOARD, // LSP Admin dashboard
  [AppRole.ASSESSOR]: AppPaths.DASHBOARD, // Assessor dashboard (future)
  [AppRole.DIRECTOR]: AppPaths.ADMIN_DASHBOARD, // AAJI Director dashboard
}

/** Builds the Agent Approval detail URL for a registration id. */
export const agentApprovalDetailPath = (id: string): string =>
  AppPaths.ADMIN_AGENT_APPROVAL_DETAIL.replace(':id', encodeURIComponent(id))

/** Builds the Company PIC Agent Approval detail URL for a registration id. */
export const companyPicAgentApprovalDetailPath = (id: string): string =>
  AppPaths.COMPANY_PIC_AGENT_APPROVAL_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

/** Builds the Company PIC Scheme Assignment detail URL for a registration id. */
export const companyPicSchemeAssignmentDetailPath = (id: string): string =>
  AppPaths.COMPANY_PIC_SCHEME_ASSIGNMENT_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

/** Builds the Company PIC Deposit detail URL for a deposit id. */
export const companyPicDepositDetailPath = (id: string): string =>
  AppPaths.COMPANY_PIC_DEPOSIT_DETAIL.replace(':id', encodeURIComponent(id))

/** Builds the Company PIC Candidate Enrollment detail URL for an enrollment id. */
export const companyPicCandidateEnrollmentDetailPath = (id: string): string =>
  AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

/** Builds the Company PIC top-up resubmission URL for a returned top-up. */
export const companyPicDepositResubmitPath = (id: string): string =>
  AppPaths.COMPANY_PIC_DEPOSIT_RESUBMIT.replace(':id', encodeURIComponent(id))

/** Builds the Company PIC transfer URL for an enrollment id. */
export const companyPicCandidateEnrollmentTransferPath = (id: string): string =>
  AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT_TRANSFER.replace(
    ':id',
    encodeURIComponent(id)
  )

/** Builds the Company PIC report detail URL for a report key. */
export const companyPicReportViewPath = (reportKey: string): string =>
  AppPaths.COMPANY_PIC_REPORT_VIEW.replace(
    ':reportKey',
    encodeURIComponent(reportKey)
  )

/** Builds the Eligibility detail URL for a case id. */
export const eligibilityDetailPath = (id: string): string =>
  AppPaths.ADMIN_ELIGIBILITY_DETAIL.replace(':id', encodeURIComponent(id))

/** Builds the LSP Assessment Schedule detail URL for a schedule id. */
export const lspScheduleDetailPath = (id: string): string =>
  AppPaths.LSP_SCHEDULE_DETAIL.replace(':id', encodeURIComponent(id))

/** Builds the LSP Assessment Schedule edit URL for a schedule id. */
export const lspScheduleEditPath = (id: string): string =>
  AppPaths.LSP_SCHEDULE_EDIT.replace(':id', encodeURIComponent(id))

/** Builds the LSP APL Verification detail URL for a submission id. */
export const lspAplVerificationDetailPath = (id: string): string =>
  AppPaths.LSP_APL_VERIFICATION_DETAIL.replace(':id', encodeURIComponent(id))

/** Builds the LSP Candidate Tracking timeline URL for a candidate id. */
export const lspCandidateDetailPath = (id: string): string =>
  AppPaths.LSP_CANDIDATE_DETAIL.replace(':id', encodeURIComponent(id))

/** Builds the LSP Admin report URL for a report key. */
export const lspReportViewPath = (reportKey: string): string =>
  AppPaths.LSP_REPORT_VIEW.replace(':reportKey', encodeURIComponent(reportKey))

/** Builds the URL of one report from its key. */
export const reportPath = (reportKey: string): string =>
  AppPaths.ADMIN_REPORT_VIEW.replace(
    ':reportKey',
    encodeURIComponent(reportKey)
  )

/** Builds the Finance deposit detail URL for a deposit id. */
export const financeDepositDetailPath = (id: string): string =>
  AppPaths.FINANCE_DEPOSIT_DETAIL.replace(':id', encodeURIComponent(id))

/** Builds the Finance invoice detail URL for an invoice id. */
export const financeInvoiceDetailPath = (id: string): string =>
  AppPaths.FINANCE_INVOICE_DETAIL.replace(':id', encodeURIComponent(id))

/** Builds the Finance invoice edit URL for a draft invoice. */
export const financeInvoiceEditPath = (id: string): string =>
  AppPaths.FINANCE_INVOICE_EDIT.replace(':id', encodeURIComponent(id))

/** Builds the Finance fee deduction detail URL. */
export const financeDeductionDetailPath = (id: string): string =>
  AppPaths.FINANCE_DEDUCTION_DETAIL.replace(':id', encodeURIComponent(id))

/** New fee deduction, optionally for one company. */
export const financeNewDeductionPath = (companyId?: string): string =>
  companyId
    ? `${AppPaths.FINANCE_DEDUCTION_NEW}?companyId=${encodeURIComponent(companyId)}`
    : AppPaths.FINANCE_DEDUCTION_NEW

/** Builds the Company PIC view of an invoice sent by AAJI Finance. */
export const companyPicInvoiceDetailPath = (id: string): string =>
  AppPaths.COMPANY_PIC_INVOICE_DETAIL.replace(':id', encodeURIComponent(id))

export const companyDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_COMPANY_DETAIL.replace(':id', encodeURIComponent(id))

export const companyEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_COMPANY_EDIT.replace(':id', encodeURIComponent(id))

export const assessorDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_ASSESSOR_DETAIL.replace(':id', encodeURIComponent(id))

export const assessorEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_ASSESSOR_EDIT.replace(':id', encodeURIComponent(id))

export const assessmentCenterDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_ASSESSMENT_CENTER_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

export const assessmentCenterEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_ASSESSMENT_CENTER_EDIT.replace(
    ':id',
    encodeURIComponent(id)
  )

export const competencyLevelDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_COMPETENCY_LEVEL_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

export const competencyLevelEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_COMPETENCY_LEVEL_EDIT.replace(
    ':id',
    encodeURIComponent(id)
  )

export const certificationSchemeDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEME_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

export const certificationSchemeEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEME_EDIT.replace(
    ':id',
    encodeURIComponent(id)
  )

export const permissionDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_PERMISSION_DETAIL.replace(':id', encodeURIComponent(id))

export const permissionEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_PERMISSION_EDIT.replace(':id', encodeURIComponent(id))

export const lookupValueDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_LOOKUP_VALUE_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

export const lookupValueEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_LOOKUP_VALUE_EDIT.replace(':id', encodeURIComponent(id))

export const notificationTemplateDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_NOTIFICATION_TEMPLATE_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

export const notificationTemplateEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_NOTIFICATION_TEMPLATE_EDIT.replace(
    ':id',
    encodeURIComponent(id)
  )

export const emailTemplateDetailPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_EMAIL_TEMPLATE_DETAIL.replace(
    ':id',
    encodeURIComponent(id)
  )

export const emailTemplateEditPath = (id: string): string =>
  AppPaths.ADMIN_MASTER_EMAIL_TEMPLATE_EDIT.replace(
    ':id',
    encodeURIComponent(id)
  )

export const userDetailPath = (id: string): string =>
  AppPaths.ADMIN_SYSTEM_USER_DETAIL.replace(':id', encodeURIComponent(id))

export const userEditPath = (id: string): string =>
  AppPaths.ADMIN_SYSTEM_USER_EDIT.replace(':id', encodeURIComponent(id))

export const getDefaultPathForRole = (role: AppRoleType | null): string =>
  role ? ROLE_DEFAULT_PATHS[role] : AppPaths.DASHBOARD
