import type {
  ReportCatalogItem,
  ReportRow,
} from '@project/Types/Features/admin'

import agentApprovalsJson from './reports.agent-approvals.response.json'
import assessmentProgressJson from './reports.assessment-progress.response.json'
import candidateEnrollmentJson from './reports.candidate-enrollment.response.json'
import catalogJson from './reports.catalog.response.json'
import clipboardCheckJson from './reports.clipboard-check.response.json'
import depositManagementJson from './reports.deposit-management.response.json'

/** Static report catalog rows, one entry per report. */
const REPORT_CATALOG: ReportCatalogItem[] = (
  catalogJson as unknown as {
    data: ReportCatalogItem[]
  }
).data

/** Static report rows, one file per report (`reports.<name>.response.json`). */
const REPORT_ROWS: Record<string, ReportRow[]> = {
  'agent-approvals': (
    agentApprovalsJson as unknown as {
      data: ReportRow[]
    }
  ).data,
  'candidate-enrollment': (
    candidateEnrollmentJson as unknown as {
      data: ReportRow[]
    }
  ).data,
  'deposit-management': (
    depositManagementJson as unknown as {
      data: ReportRow[]
    }
  ).data,
  'assessment-progress': (
    assessmentProgressJson as unknown as {
      data: ReportRow[]
    }
  ).data,
  'clipboard-check': (
    clipboardCheckJson as unknown as {
      data: ReportRow[]
    }
  ).data,
}

export const getReportCatalogItems = (): ReportCatalogItem[] =>
  structuredClone(REPORT_CATALOG)

export const getReportRows = (key: string): ReportRow[] =>
  structuredClone(REPORT_ROWS[key] ?? [])
