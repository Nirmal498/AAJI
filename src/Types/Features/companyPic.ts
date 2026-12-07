/**
 * Company PIC API contract.
 *
 * These types describe the JSON shapes in `src/Mocks/CompanyPic/*.response.json`.
 * They stay the same when the mock `queryFn` endpoints are swapped for real
 * `query` endpoints.
 */

import type {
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
  companyCode: string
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

export interface CompanyPicAgentApprovalListItem {
  id: string
  sequenceNumber: number
  fullName: string
  agentCode: string
  nik: string
  position: Position
  productType: ProductType
  classification: Classification
  scheme: Scheme | null
  picApproval: { status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED' }
  submittedAt: string
}

export interface CompanyPicAgentApprovalDetail {
  id: string
  sequenceNumber: number
  fullName: string
  agentCode: string
  nik: string
  email: string
  phoneNumber: string
  position: Position
  productType: ProductType
  classification: Classification
  classificationBasis: string
  formTrack: FormTrack
  scheme: Scheme | null
  uniqueCode: string | null
  picApproval: {
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED'
    decidedBy: string | null
    decidedAt: string | null
    comment: string | null
  }
  idDocument: {
    fileName: string
    uploadedAt: string
    thumbnailUrl: string | null
  }
  selfie: {
    fileName: string
    uploadedAt: string
    thumbnailUrl: string | null
  }
  signature: {
    fileName: string
    uploadedAt: string
    thumbnailUrl: string | null
  }
  submittedAt: string
}

export interface CompanyPicApprovalHistoryItem {
  id: string
  date: string
  action: 'SUBMITTED' | 'PIC_APPROVED' | 'PIC_REJECTED' | 'PIC_RETURNED'
  performedBy: string
  role: string
  fromStatus: string | null
  toStatus: string
  comment: string | null
}

export interface CompanyPicAgentApprovalsQueryArgs extends ListQueryArgs {
  picApproval?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED'
  scheme?: Scheme
  classification?: Classification
  position?: Position
  productType?: ProductType
}

export interface DecideCompanyPicAgentApprovalArgs {
  id: string
  decision: 'APPROVED' | 'REJECTED' | 'RETURNED'
  comment?: string
}

// ─── Scheme & Form Assignment (Module 10) ────────────────────────────────────

export interface SchemeAssignmentItem {
  id: string
  agentCode: string
  fullName: string
  uniqueCode: string | null
  scheme: Scheme | null
  competencyLevel: 'JK3' | 'JK4' | null
  formTrack: FormTrack | null
  applicableForms: string[]
  status: 'DRAFT' | 'ASSIGNED' | 'PENDING_REVIEW'
  assignedAt: string | null
}

export interface SchemeAssignmentDetail {
  id: string
  agentCode: string
  fullName: string
  nik: string
  email: string
  currentScheme: Scheme | null
  currentCompetencyLevel: 'JK3' | 'JK4' | null
  currentFormTrack: FormTrack | null
  currentUniqueCodes: string[]
  newScheme: Scheme | null
  newCompetencyLevel: 'JK3' | 'JK4' | null
  newFormTrack: FormTrack | null
  newUniqueCodes: string[]
  applicableForms: {
    formName: string
    isRequired: boolean
    isApplicable: boolean
  }[]
  status: 'DRAFT' | 'ASSIGNED' | 'PENDING_REVIEW'
  createdAt: string
  submittedAt: string | null
}

export interface UpdateSchemeAssignmentArgs {
  id: string
  scheme: Scheme
  competencyLevel: 'JK3' | 'JK4'
  formTrack: FormTrack
  uniqueCodes: string[]
}

export interface SchemeAssignmentQueryArgs extends ListQueryArgs {
  scheme?: Scheme
  competencyLevel?: 'JK3' | 'JK4'
  status?: 'DRAFT' | 'ASSIGNED' | 'PENDING_REVIEW'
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
