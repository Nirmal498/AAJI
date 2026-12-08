import { Banknote, RotateCcw, TrendingUp } from 'lucide-react'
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
import { useGetCompanyPicDashboardQuery } from '@project/Store/Api/companyPic.api'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import { formatCurrency } from '@project/Utils/stringUtils'

const KEY = 'companyPic.dashboard'

const MiniStat: React.FC<{
  label: string
  value: number
  icon?: React.ComponentType<{ className?: string }>
}> = ({ label, value, icon: Icon }) => (
  <div className="rounded-md bg-gray-50 p-3">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs text-gray-600">{label}</p>
        <p className="mt-1 text-xl font-semibold text-gray-900">
          {value.toLocaleString()}
        </p>
      </div>
      {Icon && <Icon className="h-5 w-5 text-primary-400" />}
    </div>
  </div>
)

const CompanyPicDashboardPage: React.FC = () => {
  const { t } = useAppTranslation()
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetCompanyPicDashboardQuery()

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
          <p>{getErrorMessage(t, error, 'companyPic.errors.loadDashboard')}</p>
          <Button
            className="mt-3"
            size="sm"
            variant="danger"
            onClick={() => {
              void refetch()
            }}
          >
            {t('companyPic.common.retry')}
          </Button>
        </div>
      </div>
    )
  }

  const {
    // companyName,
    metrics,
    candidateTracking,
    assessmentProgress,
    recentActivities,
  } = data

  return (
    <div>
      {header}

      {/* Company Info Header */}
      {/* <SectionCard title={t(`${KEY}.companyInfo`)} className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-600">
              {t(`${KEY}.companyNameLabel`)}
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {companyName}
            </p>
          </div>
        </div>
      </SectionCard> */}

      {/* Key Metrics Grid */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label={t(`${KEY}.metrics.totalAgents`)}
          value={metrics.totalAgents}
          to={AppPaths.COMPANY_PIC_AGENT_APPROVALS}
        />
        <StatCard
          label={t(`${KEY}.metrics.pendingApproval`)}
          value={metrics.agentsPendingApproval}
          to={AppPaths.COMPANY_PIC_AGENT_APPROVALS}
        />
        <StatCard
          label={t(`${KEY}.metrics.approved`)}
          value={metrics.agentsApproved}
        />
        <StatCard
          label={t(`${KEY}.metrics.enrolled`)}
          value={metrics.candidatesEnrolled}
          to={AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT}
        />
        <StatCard
          label={t(`${KEY}.metrics.pendingDeposit`)}
          value={metrics.pendingDepositApprovals}
          to={AppPaths.COMPANY_PIC_DEPOSIT_MANAGEMENT}
        />
      </div>

      {/* Additional Metrics */}
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <SectionCard title={t(`${KEY}.depositMetrics`)} className="h-full">
          <div className="grid gap-3">
            <MiniStat
              label={t(`${KEY}.metrics.pendingDeposit`)}
              value={metrics.pendingDepositApprovals}
              icon={Banknote}
            />
            <div className="rounded-md bg-gray-50 p-3">
              <p className="text-xs text-gray-600">
                {t(`${KEY}.metrics.totalDepositAmount`)}
              </p>
              <p className="mt-1 text-xl font-semibold text-gray-900">
                {formatCurrency(metrics.totalDepositAmount, 'IDR')}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title={t(`${KEY}.enrollmentMetrics`)} className="h-full">
          <div className="grid gap-3">
            <MiniStat
              label={t(`${KEY}.metrics.enrolled`)}
              value={metrics.candidatesEnrolled}
              icon={TrendingUp}
            />
            {metrics.agentsRejected > 0 && (
              <MiniStat
                label={t(`${KEY}.metrics.rejected`)}
                value={metrics.agentsRejected}
              />
            )}
          </div>
        </SectionCard>
      </div>

      {/* Candidate tracking */}
      <SectionCard title={t(`${KEY}.candidateTracking.title`)} className="mb-6">
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
          {candidateTracking.map(({ stage, count }, index) => {
            const first = Math.max(candidateTracking[0]?.count ?? 1, 1)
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

      {/* Assessment progress */}
      <SectionCard
        title={t(`${KEY}.assessmentProgress.title`)}
        className="mb-6"
      >
        <div className="grid grid-cols-3 gap-3">
          <MiniStat
            label={t(`${KEY}.assessmentProgress.scheduled`)}
            value={assessmentProgress.scheduled}
          />
          <MiniStat
            label={t(`${KEY}.assessmentProgress.inProgress`)}
            value={assessmentProgress.inProgress}
          />
          <MiniStat
            label={t(`${KEY}.assessmentProgress.completed`)}
            value={assessmentProgress.completed}
          />
        </div>
        <p className="mt-5 mb-2 text-xs font-medium text-gray-500">
          {t(`${KEY}.assessmentProgress.results`)}
        </p>
        <StackedBar
          segments={[
            {
              label: t(`${KEY}.assessmentProgress.competent`),
              value: assessmentProgress.competent,
              className: 'bg-success-500',
            },
            {
              label: t(`${KEY}.assessmentProgress.notYetCompetent`),
              value: assessmentProgress.notYetCompetent,
              className: 'bg-danger-500',
            },
          ]}
        />
      </SectionCard>

      {/* Recent Activities */}
      <SectionCard title={t(`${KEY}.recentActivities`)}>
        <div className="space-y-3">
          {recentActivities.length > 0 ? (
            recentActivities.map((activity) => {
              const activityTypeColor =
                {
                  AGENT_APPROVED: 'border-success-300 bg-success-50',
                  AGENT_REJECTED: 'border-danger-300 bg-danger-50',
                  DEPOSIT_APPROVED: 'border-primary-300 bg-primary-50',
                  ENROLLMENT_CREATED: 'border-info-300 bg-info-50',
                }[activity.type] || 'border-primary-300 bg-gray-50'

              return (
                <div
                  key={activity.id}
                  className={`border-l-4 p-4 ${activityTypeColor}`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {t(`${KEY}.activities.${activity.type}.title`)}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        {t(`${KEY}.activities.${activity.type}.details`, {
                          ...activity.params,
                          amount:
                            activity.params.amount === undefined
                              ? undefined
                              : formatCurrency(activity.params.amount, 'IDR'),
                        })}
                      </p>
                    </div>
                    <time className="text-xs text-gray-500 whitespace-nowrap ml-2">
                      {formatDisplayDateTime(activity.date)}
                    </time>
                  </div>
                </div>
              )
            })
          ) : (
            <p className="text-sm text-gray-500 py-4 text-center">
              {t(`${KEY}.noActivities`)}
            </p>
          )}
        </div>
      </SectionCard>
    </div>
  )
}

export default CompanyPicDashboardPage
