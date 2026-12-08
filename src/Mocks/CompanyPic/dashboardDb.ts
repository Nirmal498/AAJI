import { getCompaniesDb } from '@project/Mocks/AajiAdmin/companiesDb'
import { getOwnAgentRows } from '@project/Mocks/CompanyPic/companyPicAgents'
import { getEnrollmentSummary } from '@project/Mocks/CompanyPic/companyPicEnrollments'
import dashboardJson from '@project/Mocks/CompanyPic/dashboard.summary.response.json'
import { getDepositsDb } from '@project/Mocks/CompanyPic/depositsDb'
import type {
  CandidateTrackingStage,
  DetailResponse,
} from '@project/Types/Features/admin'
import type { CompanyPicDashboardSummary } from '@project/Types/Features/companyPic'

/**
 * Company PIC dashboard.
 *
 * The JSON holds the response shape and the figures that have no other source
 * yet (deposits, scheduling, activity feed). Agent counts are taken from the
 * live Agent Approvals store, so the dashboard always agrees with the list.
 * The company name comes from the Admin Companies master data.
 */
export const getCompanyPicDashboard = (): CompanyPicDashboardSummary => {
  const base = structuredClone(
    (dashboardJson as unknown as DetailResponse<CompanyPicDashboardSummary>)
      .data
  )
  const company = getCompaniesDb().find((item) => item.id === base.companyId)

  const rows = getOwnAgentRows()
  const deposits = getDepositsDb().list
  const enrolment = getEnrollmentSummary()
  const count = (status: string) =>
    rows.filter((row) => row.picApproval.status === status).length
  const total = rows.length
  const approved = count('APPROVED')

  // Later stages are a fixed share of PIC-approved agents (prototype only).
  const share = (ratio: number) => Math.floor(approved * ratio)
  const stageCounts: Record<CandidateTrackingStage, number> = {
    SUBMITTED: total,
    PIC_APPROVED: approved,
    ADMIN_APPROVED: share(0.85),
    ELIGIBLE: share(0.8),
    ENROLLED: share(0.7),
    ASSESSED: share(0.5),
    CERTIFIED: share(0.4),
  }

  return {
    ...base,
    companyName: company?.name ?? base.companyId,
    totalAgents: total,
    metrics: {
      ...base.metrics,
      totalAgents: total,
      agentsPendingApproval: count('PENDING'),
      agentsApproved: approved,
      agentsRejected: count('REJECTED'),
      // Live from Candidate Enrollment: seats awaiting approval or confirmed
      candidatesEnrolled:
        enrolment.statusCounts.PENDING_APPROVAL +
        enrolment.statusCounts.CONFIRMED,
      // Live from the Deposit Top-Up records
      pendingDepositApprovals: deposits.filter(
        (item) => item.status === 'PENDING'
      ).length,
      totalDepositAmount: deposits
        .filter((item) => item.status === 'APPROVED')
        .reduce((sum, item) => sum + item.amount, 0),
    },
    candidateTracking: base.candidateTracking.map((item) => ({
      ...item,
      count: stageCounts[item.stage],
    })),
    assessmentProgress: {
      ...base.assessmentProgress,
      completed: stageCounts.ASSESSED,
      competent: stageCounts.CERTIFIED,
      notYetCompetent: stageCounts.ASSESSED - stageCounts.CERTIFIED,
    },
  }
}
