import type { ReportKey } from '@project/Types/Features/admin'

/**
 * Report definitions for SOW Module 17.
 * [Prototype placeholder] The SOW lists report names only; the columns follow
 * ADMIN-PANEL-PROTOTYPE.md section 8 and must be confirmed with BA/PO.
 */
export type ReportColumnType =
  | 'text'
  | 'date'
  | 'number'
  | 'percent'
  | 'mono'
  /** Code translated through `admin.reports.values.<field>.<code>` */
  | 'code'

export interface ReportColumn {
  /** Row field, also the sort key and the `admin.reports.columns.<field>` label key */
  field: string
  type: ReportColumnType
}

export interface ReportDefinition {
  key: ReportKey
  columns: ReportColumn[]
  /** Row field the date range filter applies to. Null = report has no date. */
  dateField: string | null
  defaultSort: string
}

const text = (field: string): ReportColumn => ({ field, type: 'text' })
const date = (field: string): ReportColumn => ({ field, type: 'date' })
const num = (field: string): ReportColumn => ({ field, type: 'number' })
const code = (field: string): ReportColumn => ({ field, type: 'code' })

export const REPORT_DEFINITIONS: ReportDefinition[] = [
  {
    key: 'assessment-schedule',
    columns: [
      text('session'),
      date('date'),
      text('time'),
      code('mode'),
      text('venue'),
      num('capacity'),
      num('enrolled'),
      text('assessor'),
    ],
    dateField: 'date',
    defaultSort: 'date:desc',
  },
  {
    key: 'enrollment',
    columns: [
      text('agent'),
      text('company'),
      text('session'),
      code('enrollmentStatus'),
      date('enrolledDate'),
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
      code('currentStage'),
      code('status'),
    ],
    dateField: null,
    defaultSort: 'agent:asc',
  },
  {
    key: 'assessment-progress',
    columns: [
      text('agent'),
      text('session'),
      code('assessmentType'),
      { field: 'progress', type: 'percent' },
      text('assessor'),
    ],
    dateField: null,
    defaultSort: 'agent:asc',
  },
  {
    key: 'assessment-result-summary',
    columns: [
      text('agent'),
      text('scheme'),
      code('result'),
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
      { field: 'certificateNumber', type: 'mono' },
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
]

export const getReportDefinition = (
  key: string | undefined
): ReportDefinition | undefined =>
  REPORT_DEFINITIONS.find((definition) => definition.key === key)
