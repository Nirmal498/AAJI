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

/**
 * PENDING_APPROVAL: enrolled by the PIC, waiting for the LSP Admin (step 9).
 * CONFIRMED: the LSP Admin approved, the seat is confirmed.
 * WAITLISTED: no seat was free; promoted when a seat is released.
 * REJECTED: the LSP Admin rejected the enrollment.
 * CANCELLED: cancelled by the PIC, the seat is released.
 */
export type EnrollmentStatus =
  'PENDING_APPROVAL' | 'CONFIRMED' | 'WAITLISTED' | 'REJECTED' | 'CANCELLED'

/** Statuses that hold a place (a seat or a waitlist position). */
export const ACTIVE_ENROLLMENT_STATUSES: EnrollmentStatus[] = [
  'PENDING_APPROVAL',
  'CONFIRMED',
  'WAITLISTED',
]

export type AssessmentMode = 'ONLINE' | 'OFFLINE'
export type ScheduleStatus = 'OPEN' | 'CLOSED'

export interface ScheduleVenue {
  centerId: string
  name: string
  city: string
  address: string
}

export interface AssessmentSession {
  id: string
  /** ISO date (yyyy-mm-dd) */
  date: string
  /** HH:mm, local time */
  startTime: string
  endTime: string
  capacity: number
  seatsTaken: number
  seatsLeft: number
  assessors: { id: string; name: string }[]
  /**
   * Seats this company's agents can use: free seats in a session that has at
   * least one assessor from another company (SOW Module 7 conflict rule).
   */
  usableSeats: number
}

/** Assessment schedule created by the LSP Admin (SOW Module 7). */
export interface AssessmentSchedule {
  id: string
  code: string
  scheme: Scheme
  mode: AssessmentMode
  /** `null` for online schedules */
  venue: ScheduleVenue | null
  status: ScheduleStatus
  /** ISO 8601 */
  registrationClosesAt: string
  /** ISO date of the first and last session */
  startDate: string
  endDate: string
  sessions: AssessmentSession[]
  capacity: number
  seatsLeft: number
  /** Seats this company's agents can take, see `AssessmentSession.usableSeats` */
  usableSeats: number
  waitlistCount: number
}

export interface ScheduleQueryArgs {
  scheme?: Scheme
  mode?: AssessmentMode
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
  agentId: string
  agentCode: string
  fullName: string
  scheme: Scheme
  formTrack: FormTrack
  scheduleId: string
  scheduleCode: string
  mode: AssessmentMode
  sessionId: string | null
  /** ISO date (yyyy-mm-dd), `null` while waitlisted */
  sessionDate: string | null
  startTime: string | null
  endTime: string | null
  venueName: string | null
  assessorName: string | null
  status: EnrollmentStatus
  /** ISO 8601 */
  enrolledAt: string
  waitlistPosition: number | null
  /** Transfer and cancel are possible (active, session not started) */
  changeable: boolean
}

export type EnrollmentHistoryAction =
  | 'ENROLLED'
  | 'WAITLISTED'
  | 'PROMOTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'TRANSFERRED'
  | 'CANCELLED'

export interface EnrollmentHistoryItem {
  id: string
  /** ISO 8601 */
  date: string
  action: EnrollmentHistoryAction
  performedBy: string
  comment: string | null
}

export interface EnrollmentDetail extends EnrollmentListItem {
  nik: string
  email: string
  phoneNumber: string
  classification: Classification
  venueAddress: string | null
  cancellationReason: string | null
  /** Newest first */
  history: EnrollmentHistoryItem[]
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
  sessionDate: string | null
  startTime: string | null
  endTime: string | null
  assessorName: string | null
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
