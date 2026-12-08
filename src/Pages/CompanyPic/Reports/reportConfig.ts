/**
 * Company PIC report definitions.
 * Columns follow the admin report prototype and must be confirmed with BA/PO.
 */

export type ReportColumnType =
  | 'text'
  | 'date'
  | 'number'
  | 'percent'
  | 'mono'
  /** Code translated through `companyPic.reports.values.<field>.<code>` */
  | 'code'

export interface ReportColumn {
  field: string
  type: ReportColumnType
}

export interface ReportDefinition {
  key: string
  columns: ReportColumn[]
  dateField: string | null
  defaultSort: string
}

const text = (field: string): ReportColumn => ({ field, type: 'text' })
const date = (field: string): ReportColumn => ({ field, type: 'date' })
const num = (field: string): ReportColumn => ({ field, type: 'number' })
const code = (field: string): ReportColumn => ({ field, type: 'code' })

export const REPORT_DEFINITIONS: ReportDefinition[] = [
  {
    key: 'agent-approvals',
    columns: [
      text('agentCode'),
      text('agentName'),
      text('scheme'),
      code('picApproval'),
      code('adminApproval'),
      date('submittedAt'),
    ],
    dateField: 'submittedAt',
    defaultSort: 'submittedAt:desc',
  },
  {
    key: 'candidate-enrollment',
    columns: [
      text('agentCode'),
      text('agentName'),
      text('session'),
      code('enrollmentStatus'),
      date('enrolledAt'),
    ],
    dateField: 'enrolledAt',
    defaultSort: 'enrolledAt:desc',
  },
  {
    key: 'deposit-management',
    columns: [
      text('bankReference'),
      num('amount'),
      code('status'),
      date('submittedAt'),
    ],
    dateField: 'submittedAt',
    defaultSort: 'submittedAt:desc',
  },
  {
    key: 'assessment-progress',
    columns: [
      text('agentCode'),
      text('agentName'),
      text('session'),
      { field: 'progress', type: 'percent' },
      text('assessor'),
    ],
    dateField: null,
    defaultSort: 'agentCode:asc',
  },
  {
    key: 'clipboard-check',
    columns: [
      text('verificationType'),
      text('subject'),
      code('status'),
      date('checkedAt'),
    ],
    dateField: 'checkedAt',
    defaultSort: 'checkedAt:desc',
  },
]

export const getReportDefinition = (
  key: string | undefined
): ReportDefinition | undefined =>
  REPORT_DEFINITIONS.find((definition) => definition.key === key)
