import { Link } from 'react-router-dom'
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
import { useGetLspDashboardQuery } from '@project/Store/Api/lsp.api'
import type { LspAplAgeBucket } from '@project/Types/Features/lsp'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'

const KEY = 'lsp.dashboard'

const AGE_BUCKET_COLORS: Record<LspAplAgeBucket, string> = {
  D0_2: 'bg-success-500',
  D3_7: 'bg-primary-400',
  D8_14: 'bg-warning-500',
  D15_PLUS: 'bg-danger-500',
}

const LspDashboardPage: React.FC = () => {
  const { t } = useAppTranslation()
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetLspDashboardQuery()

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
          <p>{getErrorMessage(t, error, 'lsp.errors.loadDashboard')}</p>
          <Button
            className="mt-3"
            size="sm"
            variant="danger"
            onClick={() => {
              void refetch()
            }}
          >
            {t('lsp.common.retry')}
          </Button>
        </div>
      </div>
    )
  }

  const { stats, upcomingSessionList, verificationWorkload } = data

  return (
    <div>
      {header}
      <p className="mb-4 text-xs text-gray-500">
        {t(`${KEY}.asOf`, { date: formatDisplayDateTime(data.asOf) })}
      </p>

      {/* Pending approvals and key counts (each card links to its list) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t(`${KEY}.stats.pendingApl`)}
          value={stats.pendingAplCount}
          to={`${AppPaths.LSP_APL_VERIFICATIONS}?status=PENDING`}
        />
        <StatCard
          label={t(`${KEY}.stats.returnedApl`)}
          value={stats.returnedAplCount}
          to={`${AppPaths.LSP_APL_VERIFICATIONS}?status=RETURNED`}
        />
        <StatCard
          label={t(`${KEY}.stats.upcomingSessions`)}
          value={stats.upcomingSessions}
          to={AppPaths.LSP_SCHEDULES}
        />
        <StatCard
          label={t(`${KEY}.stats.seatsAvailable`)}
          value={stats.seatsAvailable}
          to={AppPaths.LSP_SCHEDULES}
        />
        <StatCard
          label={t(`${KEY}.stats.unassignedSessions`)}
          value={stats.unassignedSessions}
          to={AppPaths.LSP_SCHEDULES}
        />
        <StatCard
          label={t(`${KEY}.stats.waitlist`)}
          value={stats.waitlistCount}
          to={AppPaths.LSP_ENROLLMENTS}
        />
        <StatCard
          label={t(`${KEY}.stats.inAssessment`)}
          value={stats.inAssessmentCount}
          to={AppPaths.LSP_ASSESSMENTS}
        />
        <StatCard
          label={t(`${KEY}.stats.certificatesIssued`)}
          value={stats.certificatesIssued}
          to={AppPaths.LSP_CERTIFICATES}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Upcoming sessions */}
        <SectionCard
          title={t(`${KEY}.upcomingSessions.title`)}
          className="h-full lg:col-span-2"
        >
          {upcomingSessionList.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {upcomingSessionList.map((session) => (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-900">
                      {session.scheduleCode} · {session.sessionName}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      {formatDisplayDate(session.date)}, {session.startTime}–
                      {session.endTime} · {t(`${KEY}.mode.${session.mode}`)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-gray-900">
                      {session.enrolledCount}/{session.capacity}
                    </p>
                    {session.assessorCount === 0 && (
                      <p className="text-xs font-medium text-danger-700">
                        {t(`${KEY}.upcomingSessions.noAssessor`)}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-center text-sm text-gray-500">
              {t(`${KEY}.upcomingSessions.empty`)}
            </p>
          )}
          <div className="mt-3 text-right">
            <Link
              to={AppPaths.LSP_SCHEDULES}
              className="text-sm font-medium text-primary-700 hover:underline"
            >
              {t(`${KEY}.upcomingSessions.viewAll`)}
            </Link>
          </div>
        </SectionCard>

        {/* Verification workload */}
        <SectionCard
          title={t(`${KEY}.verificationWorkload.title`)}
          className="h-full"
        >
          <p className="mb-2 text-xs font-medium text-gray-500">
            {t(`${KEY}.verificationWorkload.byAge`)}
          </p>
          <StackedBar
            segments={verificationWorkload.map(({ bucket, count }) => ({
              label: t(`${KEY}.verificationWorkload.buckets.${bucket}`),
              value: count,
              className: AGE_BUCKET_COLORS[bucket],
            }))}
          />
        </SectionCard>
      </div>
    </div>
  )
}

export default LspDashboardPage
