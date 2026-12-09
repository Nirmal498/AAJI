/**
 * Business rules of LSP APL Verification (SOW Module 11).
 * Statuses and checklist items are placeholders, see
 * doc/LSP-ADMIN-PANEL-FEATURES.md 4.4.
 */
import type {
  LspAplChecklistKey,
  LspAplChecklistResult,
  LspAplDecision,
  LspAplVerificationStatus,
} from '@project/Types/Features/lsp'

/** The LSP Admin decides on submissions that are waiting for review. */
export const canDecideApl = (status: LspAplVerificationStatus): boolean =>
  status === 'PENDING' || status === 'IN_REVIEW'

/** Every checklist item is mandatory (placeholder, doc 8 item 5). */
export const isChecklistItemSatisfied = (
  item: LspAplChecklistResult
): boolean =>
  item.result === 'YES' || (item.result === 'NA' && item.comment.trim() !== '')

/** Approve is allowed once every item is Yes, or N/A with a reason. */
export const isChecklistComplete = (
  checklist: LspAplChecklistResult[]
): boolean => checklist.length > 0 && checklist.every(isChecklistItemSatisfied)

/** Checklist items answered No, offered as return reasons. */
export const failedChecklistKeys = (
  checklist: LspAplChecklistResult[]
): LspAplChecklistKey[] =>
  checklist.filter((item) => item.result === 'NO').map((item) => item.key)

/** Status a decision leads to. */
export const STATUS_AFTER_DECISION: Record<
  LspAplDecision,
  LspAplVerificationStatus
> = {
  APPROVE: 'VERIFIED',
  RETURN: 'RETURNED',
  REJECT: 'REJECTED',
  CLARIFY: 'CLARIFICATION_REQUESTED',
}

export interface DecisionInput {
  decision: LspAplDecision
  comment: string
  returnReasons: LspAplChecklistKey[]
  sectionsToCorrect: string[]
  clarificationText: string
}

export type DecisionField =
  | 'comment'
  | 'returnReasons'
  | 'sectionsToCorrect'
  | 'clarificationText'
  | 'checklist'

/**
 * Fields that stop the decision from being submitted.
 * Comment is optional on Approve and mandatory on Return and Reject.
 * Clarify needs the question instead of a comment.
 */
export const missingDecisionFields = (
  input: DecisionInput,
  checklist: LspAplChecklistResult[]
): DecisionField[] => {
  const missing: DecisionField[] = []
  const { decision } = input
  if (decision === 'APPROVE' && !isChecklistComplete(checklist)) {
    missing.push('checklist')
  }
  if (
    (decision === 'RETURN' || decision === 'REJECT') &&
    !input.comment.trim()
  ) {
    missing.push('comment')
  }
  if (decision === 'RETURN' && input.returnReasons.length === 0) {
    missing.push('returnReasons')
  }
  if (decision === 'RETURN' && input.sectionsToCorrect.length === 0) {
    missing.push('sectionsToCorrect')
  }
  if (decision === 'CLARIFY' && !input.clarificationText.trim()) {
    missing.push('clarificationText')
  }
  return missing
}

/** Days from submission to `now`, never negative. */
export const waitingDaysSince = (submittedAt: string, now: number): number =>
  Math.max(0, Math.floor((now - new Date(submittedAt).getTime()) / 86_400_000))
