import type { ListQueryArgs } from './admin'

// ─── Companies (Module 18 master data) ────────────────────────────────────────

export const COMPANY_STATUSES = ['ACTIVE', 'INACTIVE'] as const

export type CompanyStatus = (typeof COMPANY_STATUSES)[number]

/**
 * [Prototype placeholder] The SOW lists Companies by name only. The fields
 * follow the product decision: name, address, city and an active flag.
 */
export interface Company {
  id: string
  name: string
  address: string
  city: string
  status: CompanyStatus
}

/** Editable values of a company (everything except the server-owned `id`). */
export type CompanyValues = Omit<Company, 'id'>

export interface CompaniesQueryArgs extends ListQueryArgs {
  status?: CompanyStatus
  city?: string
}

export interface UpdateCompanyArgs {
  id: string
  values: CompanyValues
}

// ─── Assessment Centers (Module 18 master data) ────────────────────────────────────────

export const ASSESSMENT_CENTER_STATUSES = ['ACTIVE', 'INACTIVE'] as const

export type AssessmentCenterStatus = (typeof ASSESSMENT_CENTER_STATUSES)[number]

/**
 * [Prototype placeholder] The SOW lists Assessment Centers by name only. The
 * fields follow the product decision: name, city, address and an active flag.
 * Capacity is not a field: the SOW sets capacity per schedule (Module 7).
 */
export interface AssessmentCenter {
  id: string
  name: string
  address: string
  city: string
  status: AssessmentCenterStatus
}

/** Editable values of a assessmentCenter (everything except the server-owned `id`). */
export type AssessmentCenterValues = Omit<AssessmentCenter, 'id'>

export interface AssessmentCentersQueryArgs extends ListQueryArgs {
  status?: AssessmentCenterStatus
  city?: string
}

export interface UpdateAssessmentCenterArgs {
  id: string
  values: AssessmentCenterValues
}

// ─── Competency Levels (Module 18 master data) ────────────────────────────────

export const COMPETENCY_LEVEL_STATUSES = ['ACTIVE', 'INACTIVE'] as const

export type CompetencyLevelStatus = (typeof COMPETENCY_LEVEL_STATUSES)[number]

/**
 * [Prototype placeholder] The SOW names the levels JK3 and JK4 (Jenjang
 * Kompetensi) and gives no fields. Name, description and status are our
 * decision. There is no code field.
 */
export interface CompetencyLevel {
  id: string
  name: string
  /** Empty string when not set */
  description: string
  status: CompetencyLevelStatus
}

export type CompetencyLevelValues = Omit<CompetencyLevel, 'id'>

export interface CompetencyLevelsQueryArgs extends ListQueryArgs {
  status?: CompetencyLevelStatus
}

export interface UpdateCompetencyLevelArgs {
  id: string
  values: CompetencyLevelValues
}

// ─── Certification Schemes (Module 18 master data) ────────────────────────────

export const CERTIFICATION_SCHEME_STATUSES = ['ACTIVE', 'INACTIVE'] as const

export type CertificationSchemeStatus =
  (typeof CERTIFICATION_SCHEME_STATUSES)[number]

/**
 * [Prototype placeholder] The SOW gives no scheme names or fields. A scheme has
 * a name and sits at one competency level. The CL / Portfolio form track is not
 * a scheme field: it follows the agent's classification (SOW Module 10).
 */
export interface CertificationScheme {
  id: string
  name: string
  competencyLevelId: string
  /** Joined from the Competency Levels master, read-only */
  competencyLevelName: string
  status: CertificationSchemeStatus
}

/** Editable values of a scheme. */
export type CertificationSchemeValues = Omit<
  CertificationScheme,
  'id' | 'competencyLevelName'
>

export interface CertificationSchemesQueryArgs extends ListQueryArgs {
  status?: CertificationSchemeStatus
  competencyLevelId?: string
}

export interface UpdateCertificationSchemeArgs {
  id: string
  values: CertificationSchemeValues
}

// ─── Roles (Module 18 master data, read-only) ─────────────────────────────────

/**
 * [Prototype placeholder] The seven platform roles. The list is read-only: the
 * name and description are translated on the client from `code`.
 */
export interface Role {
  id: string
  code: string
}

export type RolesQueryArgs = ListQueryArgs

// ─── Permissions (Module 18 master data) ──────────────────────────────────────

/**
 * [Prototype placeholder] The SOW lists Permissions by name only. Code, name
 * and module are our decision.
 */
export interface Permission {
  id: string
  code: string
  name: string
  module: string
}

/** Editable values of a permission (everything except the server-owned `id`). */
export type PermissionValues = Omit<Permission, 'id'>

export interface PermissionsQueryArgs extends ListQueryArgs {
  module?: string
}

export interface UpdatePermissionArgs {
  id: string
  values: PermissionValues
}

// ─── Lookup Values (Module 18 master data) ────────────────────────────────────

export const LOOKUP_TYPES = [
  'GENDER',
  'MARITAL_STATUS',
  'RELIGION',
  'EDUCATION',
  'POSITION',
  'PRODUCT_TYPE',
  'CITY',
] as const

export type LookupType = (typeof LOOKUP_TYPES)[number]

export const LOOKUP_VALUE_STATUSES = ['ACTIVE', 'INACTIVE'] as const

export type LookupValueStatus = (typeof LOOKUP_VALUE_STATUSES)[number]

/**
 * [Prototype placeholder] The SOW lists Lookup Values by name only. A value
 * belongs to one lookup type and has a label and an active flag. There is
 * no code field.
 */
export interface LookupValue {
  id: string
  type: LookupType
  label: string
  status: LookupValueStatus
}

/** Editable values of a lookup value (everything except the server-owned `id`). */
export type LookupValueValues = Omit<LookupValue, 'id'>

export interface LookupValuesQueryArgs extends ListQueryArgs {
  type?: LookupType
  status?: LookupValueStatus
}

export interface UpdateLookupValueArgs {
  id: string
  values: LookupValueValues
}

// ─── Notification Templates (Module 18 master data) ───────────────────────────

/** Email has its own master (Email Templates) because it carries styling. */
export const NOTIFICATION_CHANNELS = ['SMS', 'IN_APP'] as const

export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number]

/**
 * [Prototype placeholder] A plain-text message sent for one platform event on one
 * channel. `body` may hold `{{variable}}` placeholders.
 */
export interface NotificationTemplate {
  id: string
  code: string
  name: string
  channel: NotificationChannel
  body: string
}

/** Editable values of a notification template (everything except `id`). */
export type NotificationTemplateValues = Omit<NotificationTemplate, 'id'>

export interface NotificationTemplatesQueryArgs extends ListQueryArgs {
  channel?: NotificationChannel
}

export interface UpdateNotificationTemplateArgs {
  id: string
  values: NotificationTemplateValues
}

// ─── Email Templates (Module 18 master data) ──────────────────────────────────

/**
 * [Prototype placeholder] An email sent for one event. `body` is sanitized
 * HTML written in the rich text editor and may hold `{{variable}}`
 * placeholders. The subject is plain text.
 */
export interface EmailTemplate {
  id: string
  code: string
  name: string
  subject: string
  body: string
}

/** Editable values of an email template (everything except `id`). */
export type EmailTemplateValues = Omit<EmailTemplate, 'id'>

export type EmailTemplatesQueryArgs = ListQueryArgs

export interface UpdateEmailTemplateArgs {
  id: string
  values: EmailTemplateValues
}

/** Placeholders the backend fills in when it sends a template. */
export const TEMPLATE_VARIABLES = ['agentName'] as const

// ─── Assessors (Module 18 master data) ────────────────────────────────────────

/**
 * [Prototype placeholder] The SOW lists Assessors by name only. The fields
 * follow the prototype: name, contact details and the company they belong to.
 */
export interface Assessor {
  id: string
  name: string
  email: string
  phone: string
  companyId: string
  /** Joined from the Companies master, read-only */
  companyName: string
}

/** Editable values of an assessor (everything except `id` and the joined company name). */
export type AssessorValues = Omit<Assessor, 'id' | 'companyName'>

export interface AssessorsQueryArgs extends ListQueryArgs {
  companyId?: string
}

export interface UpdateAssessorArgs {
  id: string
  values: AssessorValues
}
