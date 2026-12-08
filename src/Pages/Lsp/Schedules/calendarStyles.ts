import type { LspScheduleStatus } from '@project/Types/Features/lsp'

/** Colour by schedule status. */
export const EVENT_STATUS_CLASSES: Record<LspScheduleStatus, string> = {
  DRAFT: 'border-gray-300 bg-gray-100 text-gray-800',
  OPEN: 'border-success-300 bg-success-50 text-success-900',
  CLOSED: 'border-secondary-300 bg-secondary-50 text-secondary-900',
  IN_PROGRESS: 'border-primary-300 bg-primary-50 text-primary-900',
  COMPLETED: 'border-primary-200 bg-white text-primary-800',
  CANCELLED: 'border-danger-300 bg-danger-50 text-danger-900 line-through',
}
