/**
 * AAJI Admin API contract.
 *
 * These types describe the JSON shapes in `src/Mocks/AajiAdmin/*.response.json`.
 * They stay the same when the mock `queryFn` endpoints are swapped for real
 * `query` endpoints.
 */

// ─── Shared ───────────────────────────────────────────────────────────────────

export interface ListResponse<T> {
  data: T[]
  page: number
  pageSize: number
  total: number
}

export interface DetailResponse<T> {
  data: T
}

/** Query arguments shared by every list endpoint. */
export interface ListQueryArgs {
  page?: number
  pageSize?: number
  /** Free-text search */
  q?: string
  /** `<field>:<asc|desc>` */
  sort?: string
}

// ─── Coded values ─────────────────────────────────────────────────────────────

/** The Company PIC can also return a registration for correction. */
export type PicApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED'
export type AdminApprovalStatus =
  'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED'

/** Decisions the AAJI Admin can make on a registration. */
export type AdminDecision = Exclude<AdminApprovalStatus, 'PENDING'>

export type Classification = 'NEW_AGENT' | 'EXISTING_AGENT'
export type FormTrack = 'CL' | 'PORTFOLIO'
export type Scheme = 'JK3' | 'JK4'

export type Gender = 'M' | 'F'
export type MaritalStatus = 'S' | 'M'
export type Religion =
  'ISLAM' | 'PROTESTANT' | 'CATHOLIC' | 'HINDU' | 'BUDDHIST' | 'OTHER'
export type EducationLevel =
  'SD' | 'SLTP' | 'SLTA' | 'D1' | 'D2' | 'D3' | 'D4' | 'S1' | 'S2' | 'S3'
export type Position = 'T1' | 'T2' | 'M1' | 'M2'
export type ProductType = 'T' | 'U' | 'L' | 'B'

// ─── Agent approvals ──────────────────────────────────────────────────────────

export interface DecisionInfo<S extends string> {
  status: S
  decidedBy: string | null
  /** ISO 8601 */
  decidedAt: string | null
  comment: string | null
}

export interface UploadedDocument {
  fileName: string
  /** ISO 8601 */
  uploadedAt: string
  /** `null` renders a placeholder */
  thumbnailUrl: string | null
}

/** One row of the Agent Approvals list. */
export interface AgentApprovalListItem {
  id: string
  sequenceNumber: number
  fullName: string
  agentCode: string
  nik: string
  companyId: string
  companyName: string
  officeCity: string
  position: Position
  productType: ProductType
  classification: Classification
  /** Assigned by the Company PIC, so `null` until PIC approval */
  scheme: Scheme | null
  picApproval: { status: PicApprovalStatus }
  adminApproval: { status: AdminApprovalStatus }
  /** ISO 8601 */
  submittedAt: string
}

/** Full agent registration (33-field template + SOW workflow data). */
export interface AgentApprovalDetail {
  id: string

  // Template fields (section 4 of the prototype spec)
  sequenceNumber: number
  fullName: string
  agentCode: string
  residentialAddress: string
  residenceCity: string
  phoneNumber: string
  nik: string
  placeOfBirth: string
  /** ISO date (yyyy-mm-dd) */
  birthDate: string
  gender: Gender
  maritalStatus: MaritalStatus
  religion: Religion
  educationLevel: EducationLevel
  officeCity: string
  position: Position
  directSupervisorName: string
  /** ISO date (yyyy-mm-dd) */
  companyJoiningDate: string
  /** ISO date (yyyy-mm-dd) */
  industryEntryDate: string
  productType: ProductType
  email: string
  ktpRt: string
  ktpRw: string
  ktpDistrict: string
  ktpVillage: string
  ktpCity: string
  ktpProvince: string
  currentAddress: string
  currentRt: string
  currentRw: string
  currentDistrict: string
  currentVillage: string
  currentCity: string
  currentProvince: string

  // Extra registration data (SOW Modules 1 to 3)
  companyId: string
  companyName: string
  classification: Classification
  classificationBasis: string
  formTrack: FormTrack
  scheme: Scheme | null
  uniqueCode: string | null
  idDocument: UploadedDocument
  selfie: UploadedDocument
  signature: UploadedDocument
  picApproval: DecisionInfo<PicApprovalStatus>
  adminApproval: DecisionInfo<AdminApprovalStatus>
  /** ISO 8601 */
  submittedAt: string
}

export type ApprovalHistoryAction =
  | 'SUBMITTED'
  | 'PIC_APPROVED'
  | 'PIC_REJECTED'
  | 'PIC_RETURNED'
  | 'ADMIN_APPROVED'
  | 'ADMIN_REJECTED'
  | 'ADMIN_RETURNED'

export interface ApprovalHistoryItem {
  id: string
  /** ISO 8601 */
  date: string
  action: ApprovalHistoryAction
  performedBy: string
  /** Role code (`AGENT`, `COMPANY_PIC`, `ADMIN`), translated in the UI via `roles.<code>` */
  role: string
  fromStatus: string | null
  toStatus: string
  comment: string | null
}

export interface AgentApprovalsQueryArgs extends ListQueryArgs {
  adminApproval?: AdminApprovalStatus
  companyId?: string
  scheme?: Scheme
  classification?: Classification
  position?: Position
  productType?: ProductType
  officeCity?: string
  /** ISO date (yyyy-mm-dd), inclusive */
  submittedFrom?: string
  /** ISO date (yyyy-mm-dd), inclusive */
  submittedTo?: string
}

export interface DecideAgentApprovalArgs {
  id: string
  decision: AdminDecision
  /** Mandatory for REJECTED and RETURNED */
  comment?: string
}

// ─── Dashboard (Module 17) ────────────────────────────────────────────────────

/**
 * [Prototype placeholder] The SOW lists the dashboard parts by name only
 * (assessment statistics, enrollment summary, certification progress,
 * pending approvals, candidate tracking). Fields below are not SOW-defined.
 */
export type CandidateTrackingStage =
  | 'SUBMITTED'
  | 'PIC_APPROVED'
  | 'ADMIN_APPROVED'
  | 'ELIGIBLE'
  | 'ENROLLED'
  | 'ASSESSED'
  | 'CERTIFIED'

export interface DashboardSummary {
  /** ISO 8601 time the figures were produced */
  asOf: string
  stats: {
    pendingAgentApprovals: number
    pendingEligibilityCases: number
    eligibleAgents: number
    rejectedAgents: number
  }
  assessmentStatistics: {
    scheduledSessions: number
    inProgress: number
    completed: number
    competent: number
    notYetCompetent: number
  }
  enrollmentSummary: {
    totalEnrolled: number
    byScheme: {
      scheme: Scheme
      count: number
      byFormTrack: { formTrack: FormTrack; count: number }[]
    }[]
  }
  certificationProgress: {
    assessed: number
    competent: number
    certificatesIssued: number
    awaitingCertificate: number
  }
  candidateTracking: { stage: CandidateTrackingStage; count: number }[]
}

// ─── Eligibility (Module 6) ───────────────────────────────────────────────────

export type EligibilityStatus = 'PENDING' | 'ELIGIBLE' | 'REJECTED' | 'ON_HOLD'
/**
 * [Prototype placeholder] The SOW does not name the financial verification
 * status values. Finance marks it in the system (assumption).
 */
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

/** Decisions the AAJI Admin can record on an eligibility case. */
export type EligibilityDecision = Exclude<EligibilityStatus, 'PENDING'>

/** One row of the Eligibility list. */
export interface EligibilityListItem {
  id: string
  sequenceNumber: number
  fullName: string
  agentCode: string
  nik: string
  companyId: string
  companyName: string
  scheme: Scheme | null
  classification: Classification
  picApproval: { status: PicApprovalStatus }
  adminApproval: { status: AdminApprovalStatus }
  financialVerificationStatus: VerificationStatus
  eligibilityStatus: EligibilityStatus
}

export interface EligibilityDetail extends EligibilityListItem {
  formTrack: FormTrack
  officeCity: string
  position: Position
  productType: ProductType
  picApproval: DecisionInfo<PicApprovalStatus>
  adminApproval: DecisionInfo<AdminApprovalStatus>
  /** Latest eligibility decision; all `null` while PENDING */
  eligibilityDecision: {
    decidedBy: string | null
    /** ISO 8601 */
    decidedAt: string | null
    comment: string | null
  }
}

export type EligibilityHistoryAction =
  'ELIGIBILITY_CONFIRMED' | 'ELIGIBILITY_HELD' | 'ELIGIBILITY_REJECTED'

export interface EligibilityHistoryItem {
  id: string
  /** ISO 8601 */
  date: string
  action: EligibilityHistoryAction
  performedBy: string
  fromStatus: EligibilityStatus | null
  toStatus: EligibilityStatus
  comment: string | null
}

export interface EligibilityQueryArgs extends ListQueryArgs {
  eligibilityStatus?: EligibilityStatus
  financialVerificationStatus?: VerificationStatus
  companyId?: string
  scheme?: Scheme
  classification?: Classification
}

export interface DecideEligibilityArgs {
  id: string
  decision: EligibilityDecision
  /** Mandatory for ON_HOLD and REJECTED */
  comment?: string
}

// ─── Reports (Module 17) ──────────────────────────────────────────────────────

/** SOW Module 17 operational reports. Values double as the URL segment. */
export type ReportKey =
  | 'assessment-schedule'
  | 'enrollment'
  | 'candidate-status'
  | 'assessment-progress'
  | 'assessment-result-summary'
  | 'certification'
  | 'assessor-performance'
  | 'pending-activities'
  | 'rejected-candidates'

export interface ReportCatalogItem {
  id: string
  key: ReportKey
}

/**
 * One row of any report. Fields differ per report (see `reportConfig.ts` and
 * `reports.<name>.response.json`). Dates are ISO 8601, coded values are codes.
 * [Prototype placeholder] The SOW names the reports but gives no columns.
 */
export interface ReportRow {
  id: string
  [field: string]: string | number | null
}

export interface ReportQueryArgs extends ListQueryArgs {
  report: ReportKey
  /** ISO date (yyyy-mm-dd), inclusive */
  dateFrom?: string
  /** ISO date (yyyy-mm-dd), inclusive */
  dateTo?: string
}
