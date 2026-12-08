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
import type {
  LspEnrolledByRole,
  LspEnrollmentHistoryItem,
  LspEnrollmentStatus,
  LspOnlineMeeting,
  LspScheduleMode,
  LspScheduleStatus,
  LspSessionMode,
} from './lsp'

// ─── Shared ───────────────────────────────────────────────────────────────────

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
    reference?: string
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

// ─── Deposit Top-Up (Module 4) ───────────────────────────────────────────────

/**
 * PENDING: waiting for AAJI Finance. APPROVED: counted in the balance.
 * RETURNED: sent back with a remark (the SOW treats reject and return as one
 * outcome), the PIC corrects and resubmits it.
 */
export type DepositStatus = 'PENDING' | 'APPROVED' | 'RETURNED'

/** Transfer proof metadata. A real API would receive the file itself. */
export interface TransferProof {
  fileName: string
  sizeBytes: number
  mimeType: string
}

export interface DepositListItem {
  id: string
  /** ISO 8601 */
  submittedAt: string
  /** ISO date (yyyy-mm-dd) */
  transferDate: string
  amount: number
  currency: 'IDR'
  bankReference: string
  status: DepositStatus
  /** Finance remark, set when the top-up is returned */
  remark: string | null
}

export type DepositHistoryAction =
  'SUBMITTED' | 'RESUBMITTED' | 'APPROVED' | 'RETURNED'

export interface DepositHistoryItem {
  id: string
  /** ISO 8601 */
  date: string
  action: DepositHistoryAction
  performedBy: string
  comment: string | null
}

export interface DepositDetail extends DepositListItem {
  submittedBy: string
  proof: TransferProof
  verifiedBy: string | null
  /** ISO 8601 */
  verifiedAt: string | null
  /** Newest first */
  history: DepositHistoryItem[]
}

/**
 * The three cards above the form.
 * `balance` = approved top-ups minus the fees Finance already deducted.
 * `feesDue` = approved candidates not yet deducted × fee per candidate.
 * `shortfall` = what is still missing to cover `feesDue` (0 when covered).
 */
export interface DepositSummary {
  currency: 'IDR'
  balance: number
  feePerCandidate: number
  /** Candidates approved by the PIC and the AAJI Admin whose fee is not deducted yet */
  candidatesDue: number
  feesDue: number
  shortfall: number
  /** Submitted top-ups still waiting for AAJI Finance */
  pendingCount: number
  pendingAmount: number
  /** Top-ups Finance returned that the PIC still has to correct */
  returnedCount: number
  /** Number of top-ups per status, for the history tabs */
  statusCounts: Record<DepositStatus, number>
  /** Where the PIC transfers the money (AAJI's receiving account) */
  transferAccount: TransferAccount
}

/** AAJI's receiving bank account, shown in the top-up instructions. */
export interface TransferAccount {
  bankName: string
  accountNumber: string
  accountName: string
}

export interface SubmitDepositArgs {
  amount: number
  /** ISO date (yyyy-mm-dd) */
  transferDate: string
  bankReference: string
  proof: TransferProof
}

export interface ResubmitDepositArgs extends SubmitDepositArgs {
  id: string
}

export interface DepositQueryArgs extends ListQueryArgs {
  status?: DepositStatus
}

// ─── Candidate Enrollment (Module 8) ──────────────────────────────────────────
// One store with the LSP Admin: the PIC raises enrollment requests on LSP
// schedules and the LSP Admin approves or rejects them (step 9).

/** Same statuses as the LSP Admin sees. */
export type EnrollmentStatus = LspEnrollmentStatus

export interface SessionVenue {
  name: string
  city: string
  address: string
}

export interface AssessmentSession {
  id: string
  name: string
  /** ISO date (yyyy-mm-dd) */
  date: string
  /** HH:mm */
  startTime: string
  endTime: string
  mode: LspSessionMode
  /** `null` for online sessions */
  venue: SessionVenue | null
  capacity: number
  /** Approved candidates (all companies) */
  enrolledCount: number
  /** Requests waiting for LSP approval (all companies) */
  pendingCount: number
  seatsLeft: number
  assessors: { id: string; name: string }[]
  /** An assessor of this session belongs to the PIC's company (SOW Module 7) */
  conflict: boolean
  /** Seats the PIC's agents can use: upcoming, conflict-free sessions only */
  usableSeats: number
}

/** An LSP assessment schedule, as the Company PIC sees it. */
export interface AssessmentSchedule {
  id: string
  code: string
  name: string
  scheme: Scheme
  formTrack: FormTrack
  mode: LspScheduleMode
  status: LspScheduleStatus
  /** OPEN and has an upcoming session */
  openForEnrollment: boolean
  /** ISO dates of the first and last session */
  startDate: string
  endDate: string
  sessions: AssessmentSession[]
  capacity: number
  seatsLeft: number
  usableSeats: number
  waitlistCount: number
}

export interface ScheduleQueryArgs {
  scheme?: Scheme
  formTrack?: FormTrack
  mode?: LspSessionMode
}

/** An agent marked "Eligible for Scheduling" with no active enrollment. */
export interface EligibleCandidate {
  id: string
  agentCode: string
  fullName: string
  scheme: Scheme
  formTrack: FormTrack
  classification: Classification
  officeCity: string
  /** ISO 8601, when the AAJI Admin confirmed eligibility */
  eligibleSince: string | null
}

export interface EnrollmentListItem {
  id: string
  enrollmentNo: string
  agentCode: string
  fullName: string
  scheme: Scheme
  formTrack: FormTrack
  scheduleId: string
  scheduleCode: string
  scheduleName: string
  sessionId: string | null
  sessionName: string | null
  /** ISO date, `null` while waitlisted */
  sessionDate: string | null
  startTime: string | null
  endTime: string | null
  mode: LspSessionMode | null
  venueName: string | null
  assessorNames: string[]
  status: EnrollmentStatus
  /** ISO 8601 */
  enrolledAt: string
  enrolledBy: { name: string; role: LspEnrolledByRole }
  waitlistPosition: number | null
  /** Transfer and cancel are possible (active, session not started) */
  changeable: boolean
}

export interface EnrollmentDetail extends EnrollmentListItem {
  nik: string
  venueAddress: string | null
  meeting: LspOnlineMeeting | null
  cancellationReason: string | null
  /** Newest first, shared with the LSP Admin */
  history: LspEnrollmentHistoryItem[]
}

export interface EnrollmentSummary {
  readyToEnrol: number
  readyByScheme: Record<Scheme, number>
  statusCounts: Record<EnrollmentStatus, number>
}

export interface EnrollmentQueryArgs extends ListQueryArgs {
  status?: EnrollmentStatus
  scheme?: Scheme
}

export interface EnrollCandidatesArgs {
  scheduleId: string
  agentIds: string[]
}

/** Where an agent would go (preview) or went (result). */
export interface EnrollmentPlacement {
  agentId: string
  fullName: string
  agentCode: string
  /** `null` when waitlisted */
  sessionId: string | null
  sessionName: string | null
  sessionDate: string | null
  startTime: string | null
  endTime: string | null
  assessorNames: string[]
  waitlistPosition: number | null
}

export interface EnrollCandidatesResult {
  placements: EnrollmentPlacement[]
  enrolled: number
  waitlisted: number
}

export interface TransferEnrollmentArgs {
  id: string
  scheduleId: string
}

export interface CancelEnrollmentArgs {
  id: string
  reason: string
}
