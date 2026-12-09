import type { FormTrack, Scheme } from '@project/Types/Features/admin'

// ─── LSP Admin Dashboard (Module 17) ─────────────────────────────────────────

export type LspSessionMode = 'ONLINE' | 'OFFLINE'

/** Age bands for pending APL verifications. Band limits are a placeholder. */
export type LspAplAgeBucket = 'D0_2' | 'D3_7' | 'D8_14' | 'D15_PLUS'

/** The five phases of the AAJI logical process flow. */
export type LspTrackingPhase =
  | 'REGISTRATION_APPROVAL'
  | 'SCHEDULING_ENROLLMENT'
  | 'APL_MAPA_FORMS'
  | 'ASSESSMENT_EVALUATION'
  | 'CERTIFICATION'

export interface LspDashboardStats {
  /** Enrollment requests from Company PICs waiting for approval */
  pendingEnrollmentCount: number
  pendingAplCount: number
  returnedAplCount: number
  /** Sessions in the next 30 days */
  upcomingSessions: number
  /** Seats available across open sessions */
  seatsAvailable: number
  unassignedSessions: number
  waitlistCount: number
  inAssessmentCount: number
  /** Certificates issued in the current month */
  certificatesIssued: number
}

export interface LspUpcomingSession {
  id: string
  scheduleCode: string
  scheduleName: string
  sessionName: string
  scheme: Scheme
  formTrack: FormTrack
  /** ISO 8601 date */
  date: string
  startTime: string
  endTime: string
  mode: LspSessionMode
  /** Venue name for OFFLINE sessions, null for ONLINE */
  venue: string | null
  enrolledCount: number
  capacity: number
  assessorCount: number
}

export interface LspEnrollmentCapacityItem {
  scheduleCode: string
  scheduleName: string
  enrolledCount: number
  capacity: number
}

export interface LspDashboardSummary {
  /** ISO 8601 date-time the figures were calculated */
  asOf: string
  stats: LspDashboardStats
  upcomingSessionList: LspUpcomingSession[]
  verificationWorkload: { bucket: LspAplAgeBucket; count: number }[]
  enrollmentCapacity: LspEnrollmentCapacityItem[]
  assessmentStatistics: {
    scheduled: number
    inProgress: number
    completed: number
  }
  certificationProgress: {
    assessed: number
    competent: number
    notYetCompetent: number
    /** Total issued, all time */
    certificatesIssued: number
    awaitingCertificate: number
  }
  candidateTracking: { phase: LspTrackingPhase; count: number }[]
}

// ─── Assessment Schedules (Module 7) ─────────────────────────────────────────

/** Schedule statuses are a placeholder, the SOW does not name them. */
export const LSP_SCHEDULE_STATUSES = [
  'DRAFT',
  'OPEN',
  'CLOSED',
  'IN_PROGRESS',
  'COMPLETED',
  'CANCELLED',
] as const
export type LspScheduleStatus = (typeof LSP_SCHEDULE_STATUSES)[number]

/** Assessment types listed in SOW Module 14. */
export const LSP_ASSESSMENT_TYPES = [
  'INTERVIEW',
  'PRACTICAL',
  'OBSERVATION',
  'ROLE_PLAY',
  'PORTFOLIO',
  'WRITTEN',
] as const
export type LspAssessmentType = (typeof LSP_ASSESSMENT_TYPES)[number]

/** A schedule is HYBRID when its sessions mix online and offline. */
export type LspScheduleMode = LspSessionMode | 'HYBRID'

export interface LspScheduleSession {
  id: string
  name: string
  /** ISO 8601 date */
  date: string
  /** HH:mm */
  startTime: string
  /** HH:mm */
  endTime: string
  mode: LspSessionMode
  /** Assessment Center id, set for OFFLINE sessions */
  centerId: string | null
  /**
   * Zoom meeting of an ONLINE session. Created by the platform through the
   * Zoom API when the schedule is published, never entered by hand. Null for
   * OFFLINE sessions and for online sessions of a draft.
   */
  meeting: LspOnlineMeeting | null
  /** Maximum participants (SOW Module 7) */
  capacity: number
  /** Owned by Candidate Enrollment (Module 8), read-only here */
  enrolledCount: number
  /** Companies of the enrolled candidates, used for the conflict-of-interest check */
  enrolledCompanyIds: string[]
  assessorIds: string[]
}

/** Meeting details returned by the Zoom integration. Read-only in the UI. */
export interface LspOnlineMeeting {
  provider: 'ZOOM'
  meetingId: string
  joinUrl: string
  passcode: string
}

export interface LspSchedule {
  id: string
  /** e.g. SCH-2027-0001 */
  scheduleCode: string
  name: string
  schemeId: string
  scheme: Scheme
  formTrack: FormTrack
  assessmentTypes: LspAssessmentType[]
  /** HTML, sent to candidates in the invitation (SOW Module 9) */
  instructions: string
  status: LspScheduleStatus
  sessions: LspScheduleSession[]
  /** ISO 8601 date-time */
  createdAt: string
  updatedAt: string
}

/** One row of the schedule list. Derived from the schedule and its sessions. */
export interface LspScheduleListItem {
  id: string
  scheduleCode: string
  name: string
  scheme: Scheme
  formTrack: FormTrack
  sessionCount: number
  /** First session date */
  startDate: string
  /** Last session date */
  endDate: string
  mode: LspScheduleMode
  /** Venue names, or "Online" when every session is online */
  venueSummary: string
  totalCapacity: number
  enrolledCount: number
  availableSeats: number
  assessorCount: number
  status: LspScheduleStatus
}

export interface LspSchedulesQueryArgs {
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  status?: LspScheduleStatus
  scheme?: Scheme
  formTrack?: FormTrack
  mode?: LspScheduleMode
  centerId?: string
  assessorId?: string
  /** ISO date, inclusive. Matches schedules overlapping the range. */
  dateFrom?: string
  /** ISO date, inclusive */
  dateTo?: string
  hasAvailableSeats?: boolean
}

/** One session on the calendar. */
export interface LspCalendarEvent {
  sessionId: string
  scheduleId: string
  scheduleCode: string
  scheduleName: string
  sessionName: string
  scheme: Scheme
  scheduleStatus: LspScheduleStatus
  date: string
  startTime: string
  endTime: string
  mode: LspSessionMode
  centerId: string | null
  enrolledCount: number
  capacity: number
  assessorIds: string[]
}

export interface LspCalendarQueryArgs {
  /** ISO date, inclusive */
  dateFrom: string
  /** ISO date, inclusive */
  dateTo: string
  scheme?: Scheme
  mode?: LspSessionMode
  centerId?: string
  assessorId?: string
}

/** An assessor already committed to a session. Used for the double-booking check. */
export interface LspAssessorBooking {
  assessorId: string
  scheduleId: string
  scheduleCode: string
  sessionId: string
  date: string
  startTime: string
  endTime: string
}

export type LspScheduleHistoryAction =
  | 'CREATED'
  | 'UPDATED'
  | 'PUBLISHED'
  | 'ASSESSORS_CHANGED'
  | 'RESCHEDULED'
  | 'CANCELLED'
  | 'CLOSED'
  | 'REOPENED'

export interface LspScheduleHistoryItem {
  id: string
  /** ISO 8601 date-time */
  date: string
  action: LspScheduleHistoryAction
  performedBy: string
  fromStatus: LspScheduleStatus | null
  toStatus: LspScheduleStatus
  comment: string | null
}

/** Session values the LSP Admin edits. `id` is absent on a new session. */
export interface LspSessionValues {
  id?: string
  name: string
  date: string
  startTime: string
  endTime: string
  mode: LspSessionMode
  centerId: string | null
  capacity: number
  assessorIds: string[]
}

export interface LspScheduleValues {
  name: string
  schemeId: string
  formTrack: FormTrack
  assessmentTypes: LspAssessmentType[]
  instructions: string
  sessions: LspSessionValues[]
}

export interface SaveLspScheduleArgs {
  /** Absent when creating */
  id?: string
  values: LspScheduleValues
  /** true = Publish (status OPEN), false = Save as Draft */
  publish: boolean
}

export interface RescheduleLspSessionArgs {
  scheduleId: string
  sessionId: string
  newDate: string
  newStartTime: string
  newEndTime: string
  newMode: LspSessionMode
  newCenterId: string | null
  reason: string
  /** Notify enrolled candidates and assessors. Nothing is sent in the prototype. */
  notify: boolean
}

export interface CancelLspScheduleArgs {
  id: string
  reason: string
  notify: boolean
}

export interface SetLspScheduleOpenStateArgs {
  id: string
  /** true = reopen, false = close */
  open: boolean
}

// ─── Enrollments (Modules 8 and 9) ───────────────────────────────────────────

/** Enrollment statuses are a placeholder, the SOW does not name them. */
export const LSP_ENROLLMENT_STATUSES = [
  'PENDING_APPROVAL',
  'ENROLLED',
  'WAITLISTED',
  'TRANSFERRED',
  'CANCELLED',
  'REJECTED',
  'ATTENDED',
  'NO_SHOW',
] as const
export type LspEnrollmentStatus = (typeof LSP_ENROLLMENT_STATUSES)[number]

/**
 * Invitation delivery statuses are a placeholder (SOW Module 9 only says
 * "delivery status"). QUEUED: waiting to go out. SENT: handed to the provider.
 */
export const LSP_INVITATION_STATUSES = ['QUEUED', 'SENT', 'FAILED'] as const
export type LspInvitationStatus = (typeof LSP_INVITATION_STATUSES)[number]

export type LspEnrolledByRole = 'COMPANY_PIC' | 'LSP_ADMIN' | 'AAJI_ADMIN'

/** Enrollment as stored. Schedule and session details are joined in on read. */
export interface LspEnrollmentRecord {
  id: string
  /** e.g. ENR-2027-0001 */
  enrollmentNo: string
  fullName: string
  agentCode: string
  /** Full national ID. The list masks it. */
  nik: string
  companyId: string
  companyName: string
  scheme: Scheme
  formTrack: FormTrack
  scheduleId: string
  /** `null` while WAITLISTED: no seat yet */
  sessionId: string | null
  enrolledBy: { name: string; role: LspEnrolledByRole }
  enrollmentStatus: LspEnrollmentStatus
  /**
   * Invitation to the agent. Queued automatically when the LSP Admin approves
   * the enrollment, and can be sent again. Null until then.
   */
  invitationStatus: LspInvitationStatus | null
  /** ISO 8601 date-time of the last send request. Null while there is none. */
  invitationSentAt: string | null
  /** ISO 8601 date-time */
  enrolledAt: string
  /** Position on the schedule's waitlist, set while WAITLISTED */
  waitlistPosition?: number | null
  /** Reason given when the enrollment was cancelled */
  cancellationReason?: string | null
}

/** One row of the enrollment list. */
export interface LspEnrollmentListItem extends LspEnrollmentRecord {
  scheduleCode: string
  scheduleName: string
  sessionName: string
  /** ISO 8601 date */
  sessionDate: string
}

export interface LspEnrollmentsQueryArgs {
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  scheduleId?: string
  enrollmentStatus?: LspEnrollmentStatus
  invitationStatus?: LspInvitationStatus
  companyId?: string
  scheme?: Scheme
  formTrack?: FormTrack
  /** ISO date, inclusive. Applies to the session date. */
  dateFrom?: string
  dateTo?: string
}

export type LspEnrollmentHistoryAction =
  | 'CREATED'
  | 'ENROLLED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'WAITLISTED'
  | 'PROMOTED'
  | 'TRANSFERRED'
  | 'INVITATION_QUEUED'
  | 'INVITATION_RESENT'

export interface LspEnrollmentHistoryItem {
  id: string
  /** ISO 8601 date-time */
  date: string
  action: LspEnrollmentHistoryAction
  performedBy: string
  fromStatus: LspEnrollmentStatus | null
  toStatus: LspEnrollmentStatus
  comment: string | null
}

export interface ApproveLspEnrollmentArgs {
  id: string
  /** Optional comment on approval */
  comment?: string
}

export interface RejectLspEnrollmentArgs {
  id: string
  /** Mandatory */
  reason: string
}

// ─── APL Verification (Module 11) ────────────────────────────────────────────

/**
 * Verification statuses are a placeholder, the SOW does not name them.
 * SOW Module 11 lists approve, reject and return for correction.
 * CLARIFICATION_REQUESTED comes from flow step 11 "Request clarification (if any)".
 */
export const LSP_APL_VERIFICATION_STATUSES = [
  'PENDING',
  'IN_REVIEW',
  'CLARIFICATION_REQUESTED',
  'RETURNED',
  'VERIFIED',
  'REJECTED',
] as const
export type LspAplVerificationStatus =
  (typeof LSP_APL_VERIFICATION_STATUSES)[number]

/** The two APL forms checked by the LSP Admin (SOW Appendix B). */
export type LspAplFormCode = 'APL-01' | 'APL-02'

/** The decisions of the LSP Admin. APPROVE sets the status to VERIFIED. */
export const LSP_APL_DECISIONS = [
  'APPROVE',
  'RETURN',
  'REJECT',
  'CLARIFY',
] as const
export type LspAplDecision = (typeof LSP_APL_DECISIONS)[number]

/** Checklist items are a placeholder, to be confirmed with the LSP. */
export const LSP_APL_CHECKLIST_KEYS = [
  'aplOneComplete',
  'aplTwoComplete',
  'idValid',
  'photoValid',
  'evidenceAttached',
  'evidenceRelevant',
  'trackMatches',
  'signaturePresent',
] as const
export type LspAplChecklistKey = (typeof LSP_APL_CHECKLIST_KEYS)[number]

export type LspAplChecklistResultValue = 'YES' | 'NO' | 'NA'

export interface LspAplChecklistResult {
  key: LspAplChecklistKey
  /** `null` = not answered yet */
  result: LspAplChecklistResultValue | null
  comment: string
}

/** Document types are a placeholder, the mandatory list per scheme is open (doc 8, item 5). */
export type LspAplDocumentType =
  'ID_CARD' | 'SELFIE' | 'SIGNATURE' | 'SUPPORTING_EVIDENCE'

export type LspAplDocumentState = 'OK' | 'NOT_OK' | 'NOT_CHECKED'

export interface LspAplDocument {
  id: string
  type: LspAplDocumentType
  mandatory: boolean
  /** `null` when the agent did not upload the document */
  fileName: string | null
  /** ISO 8601 date-time */
  uploadedAt: string | null
  state: LspAplDocumentState
  comment: string
}

export interface LspAplFormField {
  /** Wording of the official BNSP form, shown as it is */
  label: string
  value: string
}

export interface LspAplFormSection {
  id: string
  /** Official BNSP section title */
  title: string
  fields: LspAplFormField[]
}

export interface LspAplFormVersion {
  version: number
  /** ISO 8601 date-time */
  submittedAt: string
  sections: LspAplFormSection[]
}

export interface LspAplForm {
  code: LspAplFormCode
  /** Official BNSP form title */
  name: string
  /** Oldest first. The last one is the version under review. */
  versions: LspAplFormVersion[]
}

/** Comment of the LSP Admin on one form section. Visible to the agent on return. */
export interface LspAplVerificationNote {
  id: string
  formCode: LspAplFormCode
  sectionId: string
  text: string
}

export interface LspAplVerificationAgent {
  fullName: string
  agentCode: string
  /** Full national ID. Shown in full only in this detail view. */
  nik: string
  companyId: string
  companyName: string
  classification: 'NEW_AGENT' | 'EXISTING_AGENT'
}

/** The decision as stored once the LSP Admin has decided. */
export interface LspAplVerificationOutcome {
  decision: LspAplDecision
  comment: string
  returnReasons: LspAplChecklistKey[]
  sectionsToCorrect: string[]
  clarificationText: string
  /** ISO 8601 date */
  clarificationDueDate: string | null
  decidedBy: string
  /** ISO 8601 date-time */
  decidedAt: string
}

export interface LspAplVerificationDetail {
  id: string
  /** e.g. APL-2027-0001 */
  submissionNo: string
  agent: LspAplVerificationAgent
  scheme: Scheme
  formTrack: FormTrack
  scheduleId: string
  scheduleCode: string
  sessionId: string
  sessionName: string
  /** ISO 8601 date */
  sessionDate: string
  /** ISO 8601 date-time */
  submittedAt: string
  verificationStatus: LspAplVerificationStatus
  forms: LspAplForm[]
  documents: LspAplDocument[]
  checklist: LspAplChecklistResult[]
  notes: LspAplVerificationNote[]
  /** `null` until a decision is made */
  outcome: LspAplVerificationOutcome | null
}

/** One row of the verification queue. */
export interface LspAplVerificationListItem {
  id: string
  submissionNo: string
  fullName: string
  agentCode: string
  companyId: string
  companyName: string
  scheme: Scheme
  formTrack: FormTrack
  forms: LspAplFormCode[]
  scheduleId: string
  scheduleCode: string
  sessionDate: string
  submittedAt: string
  /** Days since submission while the case is open, `null` once it is decided */
  waitingDays: number | null
  /** Mandatory documents uploaded, out of all mandatory documents */
  documentsStatus: { completed: number; total: number }
  verificationStatus: LspAplVerificationStatus
  /** Name of the LSP Admin who decided, `null` while open */
  verifiedBy: string | null
}

export interface LspAplVerificationsQueryArgs {
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  verificationStatus?: LspAplVerificationStatus
  scheme?: Scheme
  formTrack?: FormTrack
  companyId?: string
  scheduleId?: string
  /** ISO date, inclusive. Applies to the submission date. */
  dateFrom?: string
  dateTo?: string
  /** Only cases that have waited more than this many days */
  waitingMoreThanDays?: number
}

export type LspAplHistoryAction =
  | 'SUBMITTED'
  | 'RESUBMITTED'
  | 'VERIFIED'
  | 'RETURNED'
  | 'REJECTED'
  | 'CLARIFICATION_REQUESTED'

export type LspAplHistoryRole = 'AGENT' | 'LSP_ADMIN'

export interface LspAplHistoryItem {
  id: string
  /** ISO 8601 date-time */
  date: string
  action: LspAplHistoryAction
  performedBy: string
  role: LspAplHistoryRole
  fromStatus: LspAplVerificationStatus | null
  toStatus: LspAplVerificationStatus
  formVersion: number
  comment: string | null
}

export interface DecideLspAplVerificationArgs {
  id: string
  decision: LspAplDecision
  /** Mandatory for RETURN and REJECT */
  comment: string
  /** Mandatory for RETURN */
  returnReasons: LspAplChecklistKey[]
  /** Mandatory for RETURN */
  sectionsToCorrect: string[]
  /** Mandatory for CLARIFY */
  clarificationText: string
  /** ISO date, optional */
  clarificationDueDate: string | null
  checklist: LspAplChecklistResult[]
  documents: Pick<LspAplDocument, 'id' | 'state' | 'comment'>[]
  notes: LspAplVerificationNote[]
}

// ─── Candidate Tracking (Module 17) ──────────────────────────────────────────

/** Step number in the 18-step AAJI logical process flow. */
export type LspCandidateStepNo =
  1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18

/** Placeholder names, not defined in the SOW (doc section 4.5.1). */
export type LspCandidateOverallStatus =
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'REJECTED'
  | 'COMPETENT'
  | 'NOT_YET_COMPETENT'
  | 'CERTIFIED'

/** Placeholder names. NOT_APPLICABLE marks the CL or PORTO steps the track skips. */
export type LspTimelineStepStatus =
  | 'COMPLETED'
  | 'IN_PROGRESS'
  | 'PENDING'
  | 'RETURNED'
  | 'REJECTED'
  | 'NOT_APPLICABLE'

export type LspTimelineActorRole =
  | 'AGENT'
  | 'COMPANY_PIC'
  | 'AAJI_ADMIN'
  | 'AAJI_FINANCE'
  | 'LSP_ADMIN'
  | 'ASSESSOR'
  | 'SYSTEM'

/** Record a timeline step links to. Only records that have a screen are linked. */
export type LspTimelineRelatedType =
  'SCHEDULE' | 'ENROLLMENT' | 'APL_VERIFICATION'

export interface LspCandidateListItem {
  id: string
  fullName: string
  agentCode: string
  companyId: string
  companyName: string
  scheme: Scheme
  formTrack: FormTrack
  /** The stage name is looked up from this number (translated on the client) */
  currentStep: LspCandidateStepNo
  scheduleId: string | null
  scheduleCode: string | null
  /** ISO date of the session, null until the candidate is enrolled */
  sessionDate: string | null
  assessorId: string | null
  assessorName: string | null
  overallStatus: LspCandidateOverallStatus
  /** ISO 8601 date-time */
  updatedAt: string
}

export interface LspTimelineStep {
  step: LspCandidateStepNo
  status: LspTimelineStepStatus
  actorRole: LspTimelineActorRole
  /** Who acted. Null until the step is done, and for system steps. */
  actorName: string | null
  /** ISO 8601 date-time the step was done. Null until then. */
  date: string | null
  related: { type: LspTimelineRelatedType; ref: string } | null
}

export interface LspCandidateTimeline {
  candidate: LspCandidateListItem
  steps: LspTimelineStep[]
}

export interface LspCandidatesQueryArgs {
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  /** Current step number */
  stage?: LspCandidateStepNo
  scheme?: Scheme
  formTrack?: FormTrack
  companyId?: string
  scheduleId?: string
  assessorId?: string
  overallStatus?: LspCandidateOverallStatus
}

// ─── Reports (Module 17) ─────────────────────────────────────────────────────

/**
 * SOW Module 17 reports for the LSP Admin, without Assessment Progress, plus
 * two LSP-specific reports from doc section 4.7 (priority P3, placeholders).
 * Values double as the URL segment.
 */
export type LspReportKey =
  | 'assessment-schedule'
  | 'enrollment'
  | 'candidate-status'
  | 'assessment-result-summary'
  | 'certification'
  | 'assessor-performance'
  | 'pending-activities'
  | 'rejected-candidates'
  | 'apl-verification-turnaround'
  | 'seat-utilisation'

export interface LspReportCatalogItem {
  id: string
  key: LspReportKey
}

export interface LspReportQueryArgs {
  report: LspReportKey
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  /** ISO date (yyyy-mm-dd), inclusive */
  dateFrom?: string
  /** ISO date (yyyy-mm-dd), inclusive */
  dateTo?: string
}

// ─── Notifications (Module 9) ────────────────────────────────────────────────

export type LspNotificationType = 'info' | 'success' | 'warning' | 'danger'

/** Dummy events. The text of each one is translated under `lsp.notifications.events`. */
export type LspNotificationEvent =
  | 'APL_SUBMITTED'
  | 'APL_RESUBMITTED'
  | 'ENROLLMENT_REQUESTED'
  | 'SESSION_FULL'
  | 'SESSION_NO_ASSESSOR'
  | 'SESSION_REMINDER'
  | 'SESSION_CANCELLED'
  | 'INVITATION_FAILED'
  | 'EVALUATION_SUBMITTED'
  | 'CERTIFICATE_ISSUED'

export interface LspNotification {
  id: string
  type: LspNotificationType
  event: LspNotificationEvent
  /** Values for the placeholders in the translated text. `date` is an ISO date. */
  params: Record<string, string>
  read: boolean
  /** ISO 8601 date-time */
  createdAt: string
}

// ─── Certificates (Module 16) ────────────────────────────────────────────────

/**
 * Placeholder names (doc section 4.5.3). The SOW lists generation, numbering,
 * digital certificate, PDF download, history, verification and email, but no
 * statuses. REVOKED depends on the open question about who may revoke.
 */
export type LspCertificateStatus =
  'PENDING_SIGN_OFF' | 'ISSUED' | 'EMAILED' | 'REVOKED'

/** Certificates exist only after a successful assessment (SOW business rule). */
export type LspCertificateResult = 'COMPETENT'

export interface LspCertificateListItem {
  id: string
  /** Null until the certificate is numbered (pending sign-off) */
  certificateNo: string | null
  fullName: string
  agentCode: string
  companyId: string
  companyName: string
  scheme: Scheme
  result: LspCertificateResult
  /** ISO 8601 date. Null until issued. */
  issuedAt: string | null
  /** ISO 8601 date. Null because the SOW gives no validity period. */
  validUntil: string | null
  status: LspCertificateStatus
  /** Public verification link. Null until the certificate is issued. */
  verificationUrl: string | null
}

export type LspCertificateHistoryAction =
  'GENERATED' | 'ISSUED' | 'EMAILED' | 'RESENT' | 'REVOKED'

export interface LspCertificateHistoryItem {
  id: string
  /** ISO 8601 date-time */
  date: string
  action: LspCertificateHistoryAction
  performedBy: string
  comment: string | null
}

export type LspCertificateEmailStatus = 'SENT' | 'DELIVERED' | 'FAILED'

export interface LspCertificateEmailLogItem {
  id: string
  /** ISO 8601 date-time */
  sentAt: string
  recipientEmail: string
  /** First send, or a resend by the LSP Admin */
  trigger: 'INITIAL' | 'RESEND'
  deliveryStatus: LspCertificateEmailStatus
}

export interface LspCertificatesQueryArgs {
  page?: number
  pageSize?: number
  q?: string
  sort?: string
  scheme?: Scheme
  status?: LspCertificateStatus
  /** Issue date range, ISO 8601 dates */
  dateFrom?: string
  dateTo?: string
}
