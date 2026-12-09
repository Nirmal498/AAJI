import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import StatCard from '@project/Components/Admin/StatCard'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths } from '@project/Routes/paths'
import { useGetFinanceDashboardSummaryQuery } from '@project/Store/Api/finance.api'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import { ACTIVITY_LABELS, labelOf, money } from '@project/Utils/financeLookups'

import { ListError } from '../Shared/DetailStates'

const KEY = 'finance.dashboard'

const AmountCard: React.FC<{ label: string; value: number; hint: string }> = ({
  label,
  value,
  hint,
}) => (
  <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
    <p className="text-sm font-medium text-gray-600">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-gray-900">{money(value)}</p>
    <p className="mt-1 text-xs text-gray-500">{hint}</p>
  </div>
)

/**
 * AAJI Finance work queue (SOW Module 5): what is waiting at each step of
 * verify deposit → deduct fees → issue invoice → tax invoice → send to PIC.
 */
const FinanceDashboardPage: React.FC = () => {
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error, refetch } =
    useGetFinanceDashboardSummaryQuery()

  const header = (
    <PageHeader
      title={t(`${KEY}.title`)}
      description={t(`${KEY}.description`)}
    />
  )

  if (isError) {
    return (
      <div>
        {header}
        <ListError
          message={getErrorMessage(t, error, 'finance.errors.loadDashboard')}
          retryLabel={t('finance.common.retry')}
          onRetry={() => {
            void refetch()
          }}
        />
      </div>
    )
  }

  if (isLoading || !data) {
    return (
      <div aria-busy="true">
        {header}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-lg bg-gray-200"
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      {header}

      <h2 className="mb-3 text-sm font-semibold text-gray-900">
        {t(`${KEY}.queueTitle`)}
      </h2>
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t(`${KEY}.metrics.pendingDeposits`)}
          value={data.pendingDeposits}
          to={AppPaths.FINANCE_DEPOSIT_VERIFICATION}
        />
        <StatCard
          label={t(`${KEY}.metrics.candidatesAwaitingDeduction`)}
          value={data.candidatesAwaitingDeduction}
          to={AppPaths.FINANCE_DEDUCTIONS}
        />
        <StatCard
          label={t(`${KEY}.metrics.draftInvoices`)}
          value={data.draftInvoices}
          to={`${AppPaths.FINANCE_INVOICES}?status=DRAFT`}
        />
        <StatCard
          label={t(`${KEY}.metrics.awaitingTaxInvoice`)}
          value={data.awaitingTaxInvoice}
          to={`${AppPaths.FINANCE_INVOICES}?status=ISSUED`}
        />
        <StatCard
          label={t(`${KEY}.metrics.awaitingSend`)}
          value={data.awaitingSend}
          to={`${AppPaths.FINANCE_INVOICES}?status=ISSUED`}
        />
        <StatCard
          label={t(`${KEY}.metrics.returnedDeposits`)}
          value={data.returnedDeposits}
          to={`${AppPaths.FINANCE_DEPOSIT_VERIFICATION}?status=RETURNED`}
        />
        <StatCard
          label={t(`${KEY}.metrics.companiesWithShortfall`)}
          value={data.companiesWithShortfall}
          to={AppPaths.FINANCE_DEDUCTIONS}
        />
      </div>

      <h2 className="mb-3 text-sm font-semibold text-gray-900">
        {t(`${KEY}.amountsTitle`)}
      </h2>
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <AmountCard
          label={t(`${KEY}.amounts.pending`)}
          value={data.pendingDepositAmount}
          hint={t(`${KEY}.amounts.pendingHint`)}
        />
        <AmountCard
          label={t(`${KEY}.amounts.approved`)}
          value={data.totalApprovedDeposits}
          hint={t(`${KEY}.amounts.approvedHint`)}
        />
        <AmountCard
          label={t(`${KEY}.amounts.deducted`)}
          value={data.totalDeducted}
          hint={t(`${KEY}.amounts.deductedHint`)}
        />
      </div>

      <SectionCard title={t(`${KEY}.activityTitle`)}>
        {data.recentActivity.length === 0 ? (
          <p className="text-sm text-gray-600">{t(`${KEY}.activityEmpty`)}</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {data.recentActivity.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-baseline justify-between gap-2 py-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {labelOf(t, ACTIVITY_LABELS, item.type)}
                  </p>
                  <p className="text-sm text-gray-600">
                    {item.companyName} · {item.reference} · {money(item.amount)}
                  </p>
                </div>
                <p className="text-xs whitespace-nowrap text-gray-500">
                  {t(`${KEY}.activityBy`, {
                    actor: item.actor,
                    date: formatDisplayDateTime(item.date),
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </div>
  )
}

export default FinanceDashboardPage
