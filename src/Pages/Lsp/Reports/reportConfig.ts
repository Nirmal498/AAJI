import type { LspReportKey } from '@project/Types/Features/lsp'

/**
 * Report definitions for SOW Module 17, LSP Admin view.
 * [Prototype placeholder] The SOW lists report names only; the columns follow
 * doc/LSP-ADMIN-PANEL-FEATURES.md section 4.7 and must be confirmed with BA/PO.
 * Assessment Progress is left out on purpose (not wanted for LSP Admin).
 */
export type ReportColumnType =
  | 'text'
  | 'date'
  | 'number'
  | 'percent'
  | 'mono'
  /** Code translated through `lsp.reports.values.<field>.<code>` */
  | 'code'
  /** Status code translated through `admin.status.<code>` */
  | 'status'
  /** Step number (1 to 18) of the certification flow, shown as its stage name */
  | 'step'

export interface ReportColumn {
  /** Row field, also the sort key and the `lsp.reports.columns.<field>` label key */
  field: string
  type: ReportColumnType
}

export interface ReportDefinition {
  key: LspReportKey
  columns: ReportColumn[]
  /** Row field the date range filter applies to. Null = report has no date. */
  dateField: string | null
  defaultSort: string
}

const text = (field: string): ReportColumn => ({ field, type: 'text' })
const mono = (field: string): ReportColumn => ({ field, type: 'mono' })
const date = (field: string): ReportColumn => ({ field, type: 'date' })
const num = (field: string): ReportColumn => ({ field, type: 'number' })
const code = (field: string): ReportColumn => ({ field, type: 'code' })
const status = (field: string): ReportColumn => ({ field, type: 'status' })

export const REPORT_DEFINITIONS: ReportDefinition[] = [
  {
    key: 'assessment-schedule',
    columns: [
      mono('schedule'),
      text('session'),
      date('date'),
      text('time'),
      code('mode'),
      text('venue'),
      num('capacity'),
      num('enrolled'),
      num('available'),
      text('assessor'),
    ],
    dateField: 'date',
    defaultSort: 'date:asc',
  },
  {
    key: 'enrollment',
    columns: [
      text('agent'),
      text('company'),
      mono('schedule'),
      text('session'),
      status('enrollmentStatus'),
      date('enrolledDate'),
      text('enrolledBy'),
    ],
    dateField: 'enrolledDate',
    defaultSort: 'enrolledDate:desc',
  },
  {
    key: 'candidate-status',
    columns: [
      text('agent'),
      text('company'),
      text('scheme'),
      { field: 'currentStage', type: 'step' },
      status('status'),
    ],
    dateField: null,
    defaultSort: 'agent:asc',
  },
  {
    key: 'assessment-result-summary',
    columns: [
      text('agent'),
      text('scheme'),
      status('result'),
      num('score'),
      date('date'),
    ],
    dateField: 'date',
    defaultSort: 'date:desc',
  },
  {
    key: 'certification',
    columns: [
      text('agent'),
      mono('certificateNumber'),
      date('issueDate'),
      text('scheme'),
    ],
    dateField: 'issueDate',
    defaultSort: 'issueDate:desc',
  },
  {
    key: 'assessor-performance',
    columns: [
      text('assessor'),
      num('sessions'),
      num('candidatesAssessed'),
      num('competent'),
      num('nyc'),
    ],
    dateField: null,
    defaultSort: 'assessor:asc',
  },
  {
    key: 'pending-activities',
    columns: [code('item'), text('party'), code('pendingWith'), date('since')],
    dateField: 'since',
    defaultSort: 'since:asc',
  },
  {
    key: 'rejected-candidates',
    columns: [
      text('agent'),
      text('company'),
      code('rejectedBy'),
      date('rejectedDate'),
      text('reason'),
    ],
    dateField: 'rejectedDate',
    defaultSort: 'rejectedDate:desc',
  },
  {
    key: 'apl-verification-turnaround',
    columns: [
      mono('submissionNo'),
      text('agent'),
      date('submittedDate'),
      date('decidedDate'),
      num('days'),
      status('outcome'),
      text('verifiedBy'),
    ],
    dateField: 'decidedDate',
    defaultSort: 'decidedDate:desc',
  },
  {
    key: 'seat-utilisation',
    columns: [
      mono('schedule'),
      text('scheduleName'),
      date('startDate'),
      num('capacity'),
      num('enrolled'),
      num('available'),
      { field: 'utilisation', type: 'percent' },
      status('status'),
    ],
    dateField: 'startDate',
    defaultSort: 'startDate:asc',
  },
]

export const getLspReportDefinition = (
  key: string | undefined
): ReportDefinition | undefined =>
  REPORT_DEFINITIONS.find((definition) => definition.key === key)
