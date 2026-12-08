/**
 * Code-to-label maps for the LSP Admin panel.
 * Values are i18n keys under `lsp.*`. Translate with `lspOptions` / `lspLabel`.
 */
import type {
  LspAssessmentType,
  LspScheduleHistoryAction,
  LspScheduleMode,
  LspScheduleStatus,
  LspSessionMode,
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
