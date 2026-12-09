import type { ReportRow } from '@project/Types/Features/admin'
import type {
  LspReportCatalogItem,
  LspReportKey,
} from '@project/Types/Features/lsp'

import aplVerificationTurnaround from './lsp.reports.apl-verification-turnaround.response.json'
import assessmentResultSummary from './lsp.reports.assessment-result-summary.response.json'
import assessmentSchedule from './lsp.reports.assessment-schedule.response.json'
import assessorPerformance from './lsp.reports.assessor-performance.response.json'
import candidateStatus from './lsp.reports.candidate-status.response.json'
import catalogJson from './lsp.reports.catalog.response.json'
import certification from './lsp.reports.certification.response.json'
import enrollment from './lsp.reports.enrollment.response.json'
import pendingActivities from './lsp.reports.pending-activities.response.json'
import rejectedCandidates from './lsp.reports.rejected-candidates.response.json'
import seatUtilisation from './lsp.reports.seat-utilisation.response.json'

const rowsOf = (json: unknown): ReportRow[] =>
  (json as { data: ReportRow[] }).data

/** Static report rows, one file per report (`lsp.reports.<name>.response.json`). */
const REPORT_ROWS: Record<LspReportKey, ReportRow[]> = {
  'assessment-schedule': rowsOf(assessmentSchedule),
  enrollment: rowsOf(enrollment),
  'candidate-status': rowsOf(candidateStatus),
  'assessment-result-summary': rowsOf(assessmentResultSummary),
  certification: rowsOf(certification),
  'assessor-performance': rowsOf(assessorPerformance),
  'pending-activities': rowsOf(pendingActivities),
  'rejected-candidates': rowsOf(rejectedCandidates),
  'apl-verification-turnaround': rowsOf(aplVerificationTurnaround),
  'seat-utilisation': rowsOf(seatUtilisation),
}

export const getLspReportCatalogItems = (): LspReportCatalogItem[] =>
  structuredClone((catalogJson as { data: LspReportCatalogItem[] }).data)

export const getLspReportRows = (key: LspReportKey): ReportRow[] =>
  structuredClone(REPORT_ROWS[key])
