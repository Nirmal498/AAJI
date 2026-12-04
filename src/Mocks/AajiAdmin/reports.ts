import type {
  DetailResponse,
  ReportCatalogItem,
  ReportKey,
  ReportRow,
} from '@project/Types/Features/admin'

import assessmentProgress from './reports.assessment-progress.response.json'
import assessmentResultSummary from './reports.assessment-result-summary.response.json'
import assessmentSchedule from './reports.assessment-schedule.response.json'
import assessorPerformance from './reports.assessor-performance.response.json'
import candidateStatus from './reports.candidate-status.response.json'
import catalog from './reports.catalog.response.json'
import certification from './reports.certification.response.json'
import enrollment from './reports.enrollment.response.json'
import pendingActivities from './reports.pending-activities.response.json'
import rejectedCandidates from './reports.rejected-candidates.response.json'

/** Static report rows, one file per report (`reports.<name>.response.json`). */
const REPORT_ROWS: Record<ReportKey, ReportRow[]> = {
  'assessment-schedule': assessmentSchedule.data,
  enrollment: enrollment.data,
  'candidate-status': candidateStatus.data,
  'assessment-progress': assessmentProgress.data,
  'assessment-result-summary': assessmentResultSummary.data,
  certification: certification.data,
  'assessor-performance': assessorPerformance.data,
  'pending-activities': pendingActivities.data,
  'rejected-candidates': rejectedCandidates.data,
}

export const getReportRows = (key: ReportKey): ReportRow[] => REPORT_ROWS[key]

export const getReportCatalogItems = (): ReportCatalogItem[] =>
  (catalog as unknown as DetailResponse<ReportCatalogItem[]>).data
