import { RotateCcw } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import StackedBar from '@project/Components/Admin/StackedBar'
import StatCard from '@project/Components/Admin/StatCard'
import { Button } from '@project/Components/Common/Button'
import Loader from '@project/Components/Common/Loader'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths } from '@project/Routes/paths'
import { useGetDashboardSummaryQuery } from '@project/Store/Api/admin.api'
import { FORM_TRACK_LABELS, SCHEME_LABELS } from '@project/Utils/adminLookups'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'

const KEY = 'admin.dashboard'

const ENROLLMENT_COLORS: Record<string, string> = {
  'JK3-CL': 'bg-primary-600',
  'JK3-PORTFOLIO': 'bg-primary-300',
  'JK4-CL': 'bg-secondary-600',
  'JK4-PORTFOLIO': 'bg-secondary-300',
}

const MiniStat: React.FC<{ label: string; value: number }> = ({
  label,
  value,
}) => (
  <div className="rounded-md bg-gray-50 p-3">
    <p className="text-xl font-semibold text-gray-900">
      {value.toLocaleString()}
    </p>
    <p className="mt-0.5 text-xs leading-snug text-gray-600">{label}</p>
  </div>
)

const DashboardPage: React.FC = () => {
  const { t } = useAppTranslation()
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetDashboardSummaryQuery()

  const header = (
    <PageHeader
      title={t(`${KEY}.title`)}
      description={t(`${KEY}.description`)}
      actions={
        <Button
          variant="ghost"
          size="sm"
          disabled={isFetching}
          onClick={() => {
            void refetch()
          }}
        >
          <RotateCcw className="mr-1 h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.refresh`)}
        </Button>
      }
    />
  )

  if (isLoading) {
    return (
      <div>
        {header}
        <div className="flex justify-center py-16 text-primary-600">
          <Loader size="lg" />
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div>
        {header}
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{getErrorMessage(t, error, 'admin.errors.loadDashboard')}</p>
          <Button
            className="mt-3"
            size="sm"
            variant="danger"
            onClick={() => {
              void refetch()
            }}
          >
            {t('admin.common.retry')}
          </Button>
        </div>
      </div>
    )
  }

  const {
    stats,
    assessmentStatistics: assessment,
    enrollmentSummary: enrollment,
    certificationProgress: certification,
    candidateTracking,
  } = data

  const issuedRate = Math.round(
    (certification.certificatesIssued / (certification.competent || 1)) * 100
  )

  return (
    <div>
      {header}
      <p className="mb-4 text-xs text-gray-500">
        {t(`${KEY}.asOf`, { date: formatDisplayDateTime(data.asOf) })}
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t(`${KEY}.stats.pendingAgentApprovals`)}
          value={stats.pendingAgentApprovals}
          to={AppPaths.ADMIN_AGENT_APPROVALS}
        />
        <StatCard
          label={t(`${KEY}.stats.pendingEligibilityCases`)}
          value={stats.pendingEligibilityCases}
          to={AppPaths.ADMIN_ELIGIBILITY}
        />
        <StatCard
          label={t(`${KEY}.stats.eligibleAgents`)}
          value={stats.eligibleAgents}
        />
        <StatCard
          label={t(`${KEY}.stats.rejectedAgents`)}
          value={stats.rejectedAgents}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard
          title={t(`${KEY}.assessmentStatistics.title`)}
          className="h-full"
        >
          <div className="grid grid-cols-3 gap-3">
            <MiniStat
              label={t(`${KEY}.assessmentStatistics.scheduledSessions`)}
              value={assessment.scheduledSessions}
            />
            <MiniStat
              label={t(`${KEY}.assessmentStatistics.inProgress`)}
              value={assessment.inProgress}
            />
            <MiniStat
              label={t(`${KEY}.assessmentStatistics.completed`)}
              value={assessment.completed}
            />
          </div>
          <p className="mt-5 mb-2 text-xs font-medium text-gray-500">
            {t(`${KEY}.assessmentStatistics.results`)}
          </p>
          <StackedBar
            segments={[
              {
                label: t(`${KEY}.assessmentStatistics.competent`),
                value: assessment.competent,
                className: 'bg-success-500',
              },
              {
                label: t(`${KEY}.assessmentStatistics.notYetCompetent`),
                value: assessment.notYetCompetent,
                className: 'bg-danger-500',
              },
            ]}
          />
        </SectionCard>

        <SectionCard
          title={t(`${KEY}.enrollmentSummary.title`)}
          className="h-full"
        >
          <p className="text-xs font-medium text-gray-500">
            {t(`${KEY}.enrollmentSummary.totalEnrolled`)}
          </p>
          <p className="mb-5 text-3xl font-semibold text-gray-900">
            {enrollment.totalEnrolled.toLocaleString()}
          </p>
          <p className="mb-2 text-xs font-medium text-gray-500">
            {t(`${KEY}.enrollmentSummary.byScheme`)}
          </p>
          <StackedBar
            segments={enrollment.byScheme.flatMap(({ scheme, byFormTrack }) =>
              byFormTrack.map(({ formTrack, count }) => ({
                label: `${SCHEME_LABELS[scheme]} ${t(FORM_TRACK_LABELS[formTrack])}`,
                value: count,
                className: ENROLLMENT_COLORS[`${scheme}-${formTrack}`] ?? '',
              }))
            )}
          />
        </SectionCard>

        <SectionCard
          title={t(`${KEY}.certificationProgress.title`)}
          className="h-full"
        >
          <p className="text-xs font-medium text-gray-500">
            {t(`${KEY}.certificationProgress.issuedRate`)}
          </p>
          <p className="mb-2 text-3xl font-semibold text-gray-900">
            {String(issuedRate)}%
          </p>
          <div className="mb-5 h-2 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-success-500"
              style={{ width: `${String(issuedRate)}%` }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <MiniStat
              label={t(`${KEY}.certificationProgress.assessed`)}
              value={certification.assessed}
            />
            <MiniStat
              label={t(`${KEY}.certificationProgress.competent`)}
              value={certification.competent}
            />
            <MiniStat
              label={t(`${KEY}.certificationProgress.certificatesIssued`)}
              value={certification.certificatesIssued}
            />
            <MiniStat
              label={t(`${KEY}.certificationProgress.awaitingCertificate`)}
              value={certification.awaitingCertificate}
            />
          </div>
        </SectionCard>
      </div>

      <SectionCard title={t(`${KEY}.candidateTracking.title`)} className="mt-4">
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
          {candidateTracking.map(({ stage, count }, index) => {
            const first = candidateTracking[0]?.count ?? 1
            return (
              <li
                key={stage}
                className="rounded-md border border-gray-200 bg-gray-50 p-3"
              >
                <p className="text-xs font-medium text-gray-500">
                  {String(index + 1)}.{' '}
                  {t(`${KEY}.candidateTracking.stages.${stage}`)}
                </p>
                <p className="mt-2 text-2xl font-semibold text-gray-900">
                  {count.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  {t(`${KEY}.candidateTracking.ofSubmitted`, {
                    percent: Math.round((count / first) * 100),
                  })}
                </p>
              </li>
            )
          })}
        </ol>
      </SectionCard>
    </div>
  )
}

export default DashboardPage
