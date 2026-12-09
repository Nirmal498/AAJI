/**
 * Code-to-label maps for the LSP Admin panel.
 * Values are i18n keys under `lsp.*`. Translate with `lspOptions` / `lspLabel`.
 */
import type {
  LspAplChecklistKey,
  LspAplChecklistResultValue,
  LspAplDecision,
  LspAplDocumentState,
  LspAplDocumentType,
  LspAplHistoryAction,
  LspAplHistoryRole,
  LspAplVerificationStatus,
  LspAssessmentType,
  LspCandidateOverallStatus,
  LspCandidateStepNo,
  LspCertificateEmailStatus,
  LspCertificateHistoryAction,
  LspCertificateStatus,
  LspEnrolledByRole,
  LspEnrollmentHistoryAction,
  LspEnrollmentStatus,
  LspInvitationStatus,
  LspScheduleHistoryAction,
  LspScheduleMode,
  LspScheduleStatus,
  LspSessionMode,
  LspTimelineActorRole,
  LspTimelineStepStatus,
} from '@project/Types/Features/lsp'
import type { SelectOption, Translate } from '@project/Utils/adminLookups'

export const LSP_SCHEDULE_STATUS_LABELS: Record<LspScheduleStatus, string> = {
  DRAFT: 'admin.status.DRAFT',
  OPEN: 'admin.status.OPEN',
  CLOSED: 'admin.status.CLOSED',
  IN_PROGRESS: 'admin.status.IN_PROGRESS',
  COMPLETED: 'admin.status.COMPLETED',
  CANCELLED: 'admin.status.CANCELLED',
}

export const LSP_SESSION_MODE_LABELS: Record<LspSessionMode, string> = {
  ONLINE: 'lsp.schedules.mode.ONLINE',
  OFFLINE: 'lsp.schedules.mode.OFFLINE',
}

export const LSP_SCHEDULE_MODE_LABELS: Record<LspScheduleMode, string> = {
  ...LSP_SESSION_MODE_LABELS,
  HYBRID: 'lsp.schedules.mode.HYBRID',
}

export const LSP_ASSESSMENT_TYPE_LABELS: Record<LspAssessmentType, string> = {
  INTERVIEW: 'lsp.schedules.assessmentType.INTERVIEW',
  PRACTICAL: 'lsp.schedules.assessmentType.PRACTICAL',
  OBSERVATION: 'lsp.schedules.assessmentType.OBSERVATION',
  ROLE_PLAY: 'lsp.schedules.assessmentType.ROLE_PLAY',
  PORTFOLIO: 'lsp.schedules.assessmentType.PORTFOLIO',
  WRITTEN: 'lsp.schedules.assessmentType.WRITTEN',
}

export const LSP_SCHEDULE_HISTORY_ACTION_LABELS: Record<
  LspScheduleHistoryAction,
  string
> = {
  CREATED: 'lsp.schedules.historyAction.CREATED',
  UPDATED: 'lsp.schedules.historyAction.UPDATED',
  PUBLISHED: 'lsp.schedules.historyAction.PUBLISHED',
  ASSESSORS_CHANGED: 'lsp.schedules.historyAction.ASSESSORS_CHANGED',
  RESCHEDULED: 'lsp.schedules.historyAction.RESCHEDULED',
  CANCELLED: 'lsp.schedules.historyAction.CANCELLED',
  CLOSED: 'lsp.schedules.historyAction.CLOSED',
  REOPENED: 'lsp.schedules.historyAction.REOPENED',
}

/** Converts a label-key map into translated select options. */
export const lspOptions = (
  t: Translate,
  labels: Record<string, string>
): SelectOption[] =>
  Object.entries(labels).map(([value, key]) => ({ value, label: t(key) }))

/** Translates a code through its label-key map, falling back to the raw code. */
export const lspLabel = (
  t: Translate,
  labels: Record<string, string>,
  code: string
): string => {
  const key = labels[code]
  return key ? t(key) : code
}

// ─── Enrollments ─────────────────────────────────────────────────────────────

export const LSP_ENROLLMENT_STATUS_LABELS: Record<LspEnrollmentStatus, string> =
  {
    PENDING_APPROVAL: 'admin.status.PENDING_APPROVAL',
    ENROLLED: 'admin.status.ENROLLED',
    WAITLISTED: 'admin.status.WAITLISTED',
    TRANSFERRED: 'admin.status.TRANSFERRED',
    CANCELLED: 'admin.status.CANCELLED',
    REJECTED: 'admin.status.REJECTED',
    ATTENDED: 'admin.status.ATTENDED',
    NO_SHOW: 'admin.status.NO_SHOW',
  }

export const LSP_ENROLLED_BY_ROLE_LABELS: Record<LspEnrolledByRole, string> = {
  COMPANY_PIC: 'lsp.enrollments.enrolledByRole.COMPANY_PIC',
  LSP_ADMIN: 'lsp.enrollments.enrolledByRole.LSP_ADMIN',
  AAJI_ADMIN: 'lsp.enrollments.enrolledByRole.AAJI_ADMIN',
}

export const LSP_ENROLLMENT_HISTORY_ACTION_LABELS: Record<
  LspEnrollmentHistoryAction,
  string
> = {
  CREATED: 'lsp.enrollments.historyAction.CREATED',
  ENROLLED: 'lsp.enrollments.historyAction.ENROLLED',
  APPROVED: 'lsp.enrollments.historyAction.APPROVED',
  REJECTED: 'lsp.enrollments.historyAction.REJECTED',
  CANCELLED: 'lsp.enrollments.historyAction.CANCELLED',
  WAITLISTED: 'lsp.enrollments.historyAction.WAITLISTED',
  PROMOTED: 'lsp.enrollments.historyAction.PROMOTED',
  TRANSFERRED: 'lsp.enrollments.historyAction.TRANSFERRED',
  INVITATION_QUEUED: 'lsp.enrollments.historyAction.INVITATION_QUEUED',
  INVITATION_RESENT: 'lsp.enrollments.historyAction.INVITATION_RESENT',
}

export const LSP_INVITATION_STATUS_LABELS: Record<LspInvitationStatus, string> =
  {
    QUEUED: 'admin.status.QUEUED',
    SENT: 'admin.status.SENT',
    FAILED: 'admin.status.FAILED',
  }

// ─── APL Verification ────────────────────────────────────────────────────────

export const LSP_APL_STATUS_LABELS: Record<LspAplVerificationStatus, string> = {
  PENDING: 'admin.status.PENDING',
  IN_REVIEW: 'admin.status.IN_REVIEW',
  CLARIFICATION_REQUESTED: 'admin.status.CLARIFICATION_REQUESTED',
  RETURNED: 'admin.status.RETURNED',
  VERIFIED: 'admin.status.VERIFIED',
  REJECTED: 'admin.status.REJECTED',
}

export const LSP_APL_DECISION_LABELS: Record<LspAplDecision, string> = {
  APPROVE: 'lsp.aplVerifications.decision.options.APPROVE',
  RETURN: 'lsp.aplVerifications.decision.options.RETURN',
  REJECT: 'lsp.aplVerifications.decision.options.REJECT',
  CLARIFY: 'lsp.aplVerifications.decision.options.CLARIFY',
}

export const LSP_APL_CHECKLIST_LABELS: Record<LspAplChecklistKey, string> = {
  aplOneComplete: 'lsp.aplVerifications.checklist.items.aplOneComplete',
  aplTwoComplete: 'lsp.aplVerifications.checklist.items.aplTwoComplete',
  idValid: 'lsp.aplVerifications.checklist.items.idValid',
  photoValid: 'lsp.aplVerifications.checklist.items.photoValid',
  evidenceAttached: 'lsp.aplVerifications.checklist.items.evidenceAttached',
  evidenceRelevant: 'lsp.aplVerifications.checklist.items.evidenceRelevant',
  trackMatches: 'lsp.aplVerifications.checklist.items.trackMatches',
  signaturePresent: 'lsp.aplVerifications.checklist.items.signaturePresent',
}

export const LSP_APL_CHECKLIST_RESULT_LABELS: Record<
  LspAplChecklistResultValue,
  string
> = {
  YES: 'lsp.aplVerifications.checklist.results.YES',
  NO: 'lsp.aplVerifications.checklist.results.NO',
  NA: 'lsp.aplVerifications.checklist.results.NA',
}

export const LSP_APL_DOCUMENT_TYPE_LABELS: Record<LspAplDocumentType, string> =
  {
    ID_CARD: 'lsp.aplVerifications.documents.types.ID_CARD',
    SELFIE: 'lsp.aplVerifications.documents.types.SELFIE',
    SIGNATURE: 'lsp.aplVerifications.documents.types.SIGNATURE',
    SUPPORTING_EVIDENCE:
      'lsp.aplVerifications.documents.types.SUPPORTING_EVIDENCE',
  }

export const LSP_APL_DOCUMENT_STATE_LABELS: Record<
  LspAplDocumentState,
  string
> = {
  OK: 'lsp.aplVerifications.documents.states.OK',
  NOT_OK: 'lsp.aplVerifications.documents.states.NOT_OK',
  NOT_CHECKED: 'lsp.aplVerifications.documents.states.NOT_CHECKED',
}

export const LSP_APL_HISTORY_ACTION_LABELS: Record<
  LspAplHistoryAction,
  string
> = {
  SUBMITTED: 'lsp.aplVerifications.historyAction.SUBMITTED',
  RESUBMITTED: 'lsp.aplVerifications.historyAction.RESUBMITTED',
  VERIFIED: 'lsp.aplVerifications.historyAction.VERIFIED',
  RETURNED: 'lsp.aplVerifications.historyAction.RETURNED',
  REJECTED: 'lsp.aplVerifications.historyAction.REJECTED',
  CLARIFICATION_REQUESTED:
    'lsp.aplVerifications.historyAction.CLARIFICATION_REQUESTED',
}

export const LSP_APL_HISTORY_ROLE_LABELS: Record<LspAplHistoryRole, string> = {
  AGENT: 'lsp.aplVerifications.historyRole.AGENT',
  LSP_ADMIN: 'lsp.aplVerifications.historyRole.LSP_ADMIN',
}

// ─── Candidate Tracking ──────────────────────────────────────────────────────

export const LSP_CANDIDATE_STATUS_LABELS: Record<
  LspCandidateOverallStatus,
  string
> = {
  IN_PROGRESS: 'admin.status.IN_PROGRESS',
  ON_HOLD: 'admin.status.ON_HOLD',
  REJECTED: 'admin.status.REJECTED',
  COMPETENT: 'admin.status.COMPETENT',
  NOT_YET_COMPETENT: 'admin.status.NOT_YET_COMPETENT',
  CERTIFIED: 'admin.status.CERTIFIED',
}

/** Step number (1 to 18) to its stage-name key. */
export const LSP_CANDIDATE_STEP_LABELS: Record<LspCandidateStepNo, string> = {
  1: 'lsp.candidates.steps.1',
  2: 'lsp.candidates.steps.2',
  3: 'lsp.candidates.steps.3',
  4: 'lsp.candidates.steps.4',
  5: 'lsp.candidates.steps.5',
  6: 'lsp.candidates.steps.6',
  7: 'lsp.candidates.steps.7',
  8: 'lsp.candidates.steps.8',
  9: 'lsp.candidates.steps.9',
  10: 'lsp.candidates.steps.10',
  11: 'lsp.candidates.steps.11',
  12: 'lsp.candidates.steps.12',
  13: 'lsp.candidates.steps.13',
  14: 'lsp.candidates.steps.14',
  15: 'lsp.candidates.steps.15',
  16: 'lsp.candidates.steps.16',
  17: 'lsp.candidates.steps.17',
  18: 'lsp.candidates.steps.18',
}

export const LSP_TIMELINE_STEP_STATUS_LABELS: Record<
  LspTimelineStepStatus,
  string
> = {
  COMPLETED: 'admin.status.COMPLETED',
  IN_PROGRESS: 'admin.status.IN_PROGRESS',
  PENDING: 'admin.status.PENDING',
  RETURNED: 'admin.status.RETURNED',
  REJECTED: 'admin.status.REJECTED',
  NOT_APPLICABLE: 'admin.status.NOT_APPLICABLE',
}

export const LSP_TIMELINE_ACTOR_ROLE_LABELS: Record<
  LspTimelineActorRole,
  string
> = {
  AGENT: 'lsp.candidates.actorRole.AGENT',
  COMPANY_PIC: 'lsp.candidates.actorRole.COMPANY_PIC',
  AAJI_ADMIN: 'lsp.candidates.actorRole.AAJI_ADMIN',
  AAJI_FINANCE: 'lsp.candidates.actorRole.AAJI_FINANCE',
  LSP_ADMIN: 'lsp.candidates.actorRole.LSP_ADMIN',
  ASSESSOR: 'lsp.candidates.actorRole.ASSESSOR',
  SYSTEM: 'lsp.candidates.actorRole.SYSTEM',
}

// ─── Certificates ────────────────────────────────────────────────────────────

export const LSP_CERTIFICATE_STATUS_LABELS: Record<
  LspCertificateStatus,
  string
> = {
  PENDING_SIGN_OFF: 'admin.status.PENDING_SIGN_OFF',
  ISSUED: 'admin.status.ISSUED',
  EMAILED: 'admin.status.EMAILED',
  REVOKED: 'admin.status.REVOKED',
}

export const LSP_CERTIFICATE_HISTORY_ACTION_LABELS: Record<
  LspCertificateHistoryAction,
  string
> = {
  GENERATED: 'lsp.certificates.historyAction.GENERATED',
  ISSUED: 'lsp.certificates.historyAction.ISSUED',
  EMAILED: 'lsp.certificates.historyAction.EMAILED',
  RESENT: 'lsp.certificates.historyAction.RESENT',
  REVOKED: 'lsp.certificates.historyAction.REVOKED',
}

export const LSP_CERTIFICATE_EMAIL_STATUS_LABELS: Record<
  LspCertificateEmailStatus,
  string
> = {
  SENT: 'lsp.certificates.emailStatus.SENT',
  DELIVERED: 'lsp.certificates.emailStatus.DELIVERED',
  FAILED: 'lsp.certificates.emailStatus.FAILED',
}
