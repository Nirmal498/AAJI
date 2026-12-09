import type {
  LspCandidateStepNo,
  LspTimelineRelatedType,
  LspTrackingPhase,
} from '@project/Types/Features/lsp'

/** The 18 processes of the AAJI logical process flow, in order. */
export const CANDIDATE_STEP_NUMBERS: LspCandidateStepNo[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
]

/** Phase each step belongs to in the flow diagram. */
export const phaseOfStep = (step: LspCandidateStepNo): LspTrackingPhase => {
  if (step <= 6) return 'REGISTRATION_APPROVAL'
  if (step <= 9) return 'SCHEDULING_ENROLLMENT'
  if (step <= 13) return 'APL_MAPA_FORMS'
  if (step <= 17) return 'ASSESSMENT_EVALUATION'
  return 'CERTIFICATION'
}

export const isStepNo = (value: number): value is LspCandidateStepNo =>
  Number.isInteger(value) && value >= 1 && value <= 18

/** i18n key of the link label for each kind of related record. */
export const RELATED_LINK_LABELS: Record<LspTimelineRelatedType, string> = {
  SCHEDULE: 'lsp.candidates.timeline.related.SCHEDULE',
  ENROLLMENT: 'lsp.candidates.timeline.related.ENROLLMENT',
  APL_VERIFICATION: 'lsp.candidates.timeline.related.APL_VERIFICATION',
}
