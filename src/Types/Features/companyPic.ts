/**
 * Company PIC API contract.
 *
 * These types describe the JSON shapes in `src/Mocks/CompanyPic/*.response.json`.
 * They stay the same when the mock `queryFn` endpoints are swapped for real
 * `query` endpoints.
 */

import type {
  AdminApprovalStatus,
  AgentApprovalDetail,
  AgentApprovalListItem,
  ApprovalHistoryItem,
  CandidateTrackingStage,
  Classification,
  FormTrack,
  ListQueryArgs,
  Position,
  ProductType,
  Scheme,
} from './admin'

// ─── Shared ───────────────────────────────────────────────────────────────────

export type DepositStatus = 'PENDING' | 'APPROVED' | 'REJECTED'
export type EnrollmentStatus = 'DRAFT' | 'PENDING' | 'ENROLLED' | 'REJECTED'

// ─── Dashboard (Module 2) ──────────────────────────────────────────────────────

export interface DashboardMetrics {
  totalAgents: number
  agentsPendingApproval: number
  agentsApproved: number
  agentsRejected: number
  candidatesEnrolled: number
  pendingDepositApprovals: number
  totalDepositAmount: number
}

export interface CompanyPicDashboardSummary {
  companyName: string
  /** Company master id (Admin Companies master data) */
  companyId: string
  totalAgents: number
  metrics: DashboardMetrics
  /** Same stage codes as the Admin dashboard, scoped to this company */
  candidateTracking: { stage: CandidateTrackingStage; count: number }[]
  assessmentProgress: {
    scheduled: number
    inProgress: number
    completed: number
    competent: number
    notYetCompetent: number
  }
  recentActivities: RecentActivity[]
}

export interface RecentActivity {
  id: string
  date: string
  type:
    | 'AGENT_APPROVED'
    | 'AGENT_REJECTED'
    | 'DEPOSIT_APPROVED'
    | 'ENROLLMENT_CREATED'
  /** Interpolation values for `companyPic.dashboard.activities.<type>` */
  params: {
    name?: string
    code?: string
    batch?: string
    amount?: number
    scheme?: Scheme
  }
}

// ─── Agent Approvals (Company PIC side, Module 2) ────────────────────────────

/**
 * The PIC works on the same registrations the AAJI Admin sees, limited to the
 * PIC's own company, so the company fields are omitted. The AAJI Admin decision
 * is read-only for the PIC.
 */
export type CompanyPicAgentApprovalListItem = Omit<
  AgentApprovalListItem,
  'companyId' | 'companyName'
>

export type CompanyPicAgentApprovalDetail = Omit<
  AgentApprovalDetail,
  'companyId' | 'companyName'
>

export type CompanyPicApprovalHistoryItem = ApprovalHistoryItem

export interface CompanyPicAgentApprovalsQueryArgs extends ListQueryArgs {
  picApproval?: AdminApprovalStatus
  adminApproval?: AdminApprovalStatus
  officeCity?: string
  /** ISO date (yyyy-mm-dd), inclusive */
  submittedFrom?: string
  /** ISO date (yyyy-mm-dd), inclusive */
  submittedTo?: string
  scheme?: Scheme
  classification?: Classification
  position?: Position
  productType?: ProductType
}

export interface DecideCompanyPicAgentApprovalArgs {
  id: string
  decision: 'APPROVED' | 'REJECTED' | 'RETURNED'
  /** Mandatory for REJECTED and RETURNED */
  comment?: string
  /** Mandatory for APPROVED: the PIC assigns the certification scheme */
  scheme?: Scheme
  /** APPROVED only: overrides the form track derived from the classification */
  formTrack?: FormTrack
}

// ─── Scheme & Form Assignment (Module 10) ────────────────────────────────────

/**
 * DRAFT: the unique code has not been entered yet.
 * ASSIGNED: scheme, form track and unique code are all set.
 */
export type SchemeAssignmentStatus = 'DRAFT' | 'ASSIGNED'

/**
 * One row per PIC-approved agent. The data lives on the shared agent
 * registration (the same record the AAJI Admin sees); the competency level and
 * the applicable forms are derived from the Admin master data.
 */
export interface SchemeAssignmentItem {
  /** Agent registration id, same as the Agent Approval record */
  id: string
  agentCode: string
  fullName: string
  classification: Classification
  scheme: Scheme | null
  /** Name of the competency level of the scheme (Admin master data) */
  competencyLevel: string | null
  formTrack: FormTrack
  uniqueCode: string | null
  formCount: number
  status: SchemeAssignmentStatus
  /** `false` once the AAJI Admin has decided */
  editable: boolean
  adminApproval: { status: AdminApprovalStatus }
  /** ISO 8601, when the PIC approved the registration */
  approvedAt: string | null
}

/** A BNSP form that applies to the chosen scheme and form track. */
export interface ApplicableForm {
  code: string
  /** Official form title, shown as prescribed */
  name: string
  required: boolean
}

export interface SchemeAssignmentDetail extends Omit<
  SchemeAssignmentItem,
  'formCount'
> {
  nik: string
  email: string
  phoneNumber: string
  classificationBasis: string
  applicableForms: ApplicableForm[]
}

export interface SchemeAssignmentFormsArgs {
  scheme: Scheme
  formTrack: FormTrack
}

export interface UpdateSchemeAssignmentArgs {
  id: string
  scheme: Scheme
  formTrack: FormTrack
  uniqueCode: string
}

export interface SchemeAssignmentQueryArgs extends ListQueryArgs {
  scheme?: Scheme
  formTrack?: FormTrack
  status?: SchemeAssignmentStatus
  classification?: Classification
  adminApproval?: AdminApprovalStatus
}

// ─── Deposit Management (Module 4) ────────────────────────────────────────────

export interface DepositListItem {
  id: string
  batchNumber: string
  submittedDate: string
  submittedBy: string
  amount: number
  currency: 'IDR'
  transactionId: string | null
  status: DepositStatus
  remark: string | null
}

export interface DepositDetail {
  id: string
  batchNumber: string
  amount: number
  currency: 'IDR'
  numberOfCandidates: number
  amountPerCandidate: number
  submittedDate: string
  submittedBy: string
  submittedEmail: string
  bankAccount: {
    bankName: string
    accountNumber: string
    accountHolder: string
  }
  transferProofFileName: string | null
  transferProofUploadedAt: string | null
  transactionId: string | null
  status: DepositStatus
  verifiedDate: string | null
  verifiedBy: string | null
  remark: string | null
}

export interface SubmitDepositArgs {
  amount: number
  numberOfCandidates: number
  bankAccount: {
    bankName: string
    accountNumber: string
    accountHolder: string
  }
  transferProofFile: File
}

export interface DepositQueryArgs extends ListQueryArgs {
  status?: DepositStatus
  submittedFrom?: string
  submittedTo?: string
}

// ─── Candidate Enrollment (Module 8) ──────────────────────────────────────────

export interface EnrollmentListItem {
  id: string
  candidateName: string
  agentCode: string
  scheme: Scheme
  competencyLevel: 'JK3' | 'JK4'
  formTrack: FormTrack
  enrollmentDate: string
  status: EnrollmentStatus
  assessmentScheduledDate: string | null
}

export interface EnrollmentDetail {
  id: string
  candidateName: string
  agentCode: string
  nik: string
  email: string
  phoneNumber: string
  scheme: Scheme
  competencyLevel: 'JK3' | 'JK4'
  formTrack: FormTrack
  uniqueCode: string
  enrollmentDate: string
  enrollmentCreatedBy: string
  status: EnrollmentStatus
  rejectionReason: string | null
  assessmentScheduledDate: string | null
  assessmentCenter: string | null
  assessmentAddress: string | null
}

export interface CreateEnrollmentArgs {
  candidateId: string
  scheme: Scheme
  competencyLevel: 'JK3' | 'JK4'
  formTrack: FormTrack
  uniqueCodes: string[]
}

export interface EnrollmentQueryArgs extends ListQueryArgs {
  scheme?: Scheme
  competencyLevel?: 'JK3' | 'JK4'
  status?: EnrollmentStatus
  enrollmentFrom?: string
  enrollmentTo?: string
}
