import { useMemo } from 'react'

import { useNavigate } from 'react-router-dom'
import { Check, Eye, X } from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { financeDepositDetailPath } from '@project/Routes/paths'
import { useGetDepositTransactionsQuery } from '@project/Store/Api/finance.api'
import type {
  DepositTransactionListItem,
  DepositTransactionQueryArgs,
} from '@project/Types/Features/finance'
import { COMPANY_OPTIONS } from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  DEPOSIT_STATUS_LABELS,
  money,
  toOptions,
} from '@project/Utils/financeLookups'

import { ListError } from '../Shared/DetailStates'
import FinanceListToolbar, {
  ResetFiltersButton,
} from '../Shared/FinanceListToolbar'
import { pickCode, useFinanceListFilters } from '../useFinanceListFilters'

import FinanceDepositDecisionDialog from './FinanceDepositDecisionDialog'
import { useDepositDecision } from './useDepositDecision'

const KEY = 'finance.depositVerification'
const FILTER_KEYS = [
  'status',
  'companyId',
  'submittedFrom',
  'submittedTo',
] as const
const MORE_KEYS = ['submittedFrom', 'submittedTo'] as const
/** URL value meaning "every status"; no value means the default (Pending). */
const ALL = 'ALL'

const FinanceDepositVerificationPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()
  const filters = useFinanceListFilters(
    FILTER_KEYS,
    'submittedAt:asc',
    MORE_KEYS
  )
  const { values } = filters
  const decision = useDepositDecision()

  const args = useMemo<DepositTransactionQueryArgs>(() => {
    // SOW: "View pending deposit transactions" is the default view
    const status =
      values.status === ''
        ? 'PENDING'
        : pickCode(DEPOSIT_STATUS_LABELS, values.status)
    const result: DepositTransactionQueryArgs = {
      page: filters.page,
      pageSize: filters.pageSize,
      sort: filters.sort,
    }
    if (filters.q) result.q = filters.q
    if (status) result.status = status
    if (values.companyId) result.companyId = values.companyId
    if (values.submittedFrom) result.submittedFrom = values.submittedFrom
    if (values.submittedTo) result.submittedTo = values.submittedTo
    return result
  }, [values, filters.page, filters.pageSize, filters.sort, filters.q])

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetDepositTransactionsQuery(args)

  const openDetail = (row: DepositTransactionListItem) => {
    void navigate(financeDepositDetailPath(row.id))
  }

  const columns: Column<DepositTransactionListItem>[] = [
    {
      key: 'submittedAt',
      header: t(`${KEY}.columns.submittedAt`),
      sortable: true,
      cell: (row) => formatDisplayDateTime(row.submittedAt),
    },
    {
      key: 'companyName',
      header: t(`${KEY}.columns.company`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => row.companyName,
    },
    {
      key: 'bankReference',
      header: t(`${KEY}.columns.bankReference`),
      cell: (row) => (
        <span className="font-mono text-xs">{row.bankReference}</span>
      ),
    },
    {
      key: 'transferDate',
      header: t(`${KEY}.columns.transferDate`),
      sortable: true,
      cell: (row) => formatDisplayDate(row.transferDate),
    },
    {
      key: 'amount',
      header: t(`${KEY}.columns.amount`),
      sortable: true,
      className: 'text-right whitespace-nowrap',
      cell: (row) => money(row.amount),
    },
    {
      key: 'submittedBy',
      header: t(`${KEY}.columns.submittedBy`),
      cell: (row) => row.submittedBy,
    },
    {
      key: 'status',
      header: t(`${KEY}.columns.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t(`${KEY}.columns.actions`),
      stickyRight: true,
      cell: (row) => {
        const name = `${row.companyName} · ${row.bankReference}`
        const decided = row.status !== 'PENDING'
        return (
          <div
            className="flex items-center gap-0.5"
            onClick={(event) => {
              event.stopPropagation()
            }}
          >
            <IconButton
              label={t(`${KEY}.rowActions.view`, { name })}
              icon={Eye}
              onClick={() => {
                openDetail(row)
              }}
            />
            <IconButton
              label={
                decided
                  ? t(`${KEY}.rowActions.decided`)
                  : t(`${KEY}.rowActions.approve`, { name })
              }
              icon={Check}
              tone="success"
              disabled={decided}
              onClick={() => {
                decision.open(row, 'APPROVED')
              }}
            />
            <IconButton
              label={
                decided
                  ? t(`${KEY}.rowActions.decided`)
                  : t(`${KEY}.rowActions.return`, { name })
              }
              icon={X}
              tone="danger"
              disabled={decided}
              onClick={() => {
                decision.open(row, 'RETURNED')
              }}
            />
          </div>
        )
      },
    },
  ]

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
      />

      <FinanceListToolbar
        searchLabel={t(`${KEY}.search`)}
        searchPlaceholder={t(`${KEY}.searchPlaceholder`)}
        query={filters.q}
        onQueryChange={filters.setQuery}
        values={{
          ...values,
          status:
            values.status === ''
              ? 'PENDING'
              : values.status === ALL
                ? ''
                : values.status,
        }}
        filters={[
          {
            key: 'status',
            label: t(`${KEY}.filters.status`),
            options: toOptions(t, DEPOSIT_STATUS_LABELS),
          },
          {
            key: 'companyId',
            label: t(`${KEY}.filters.company`),
            options: COMPANY_OPTIONS,
            searchable: true,
          },
        ]}
        moreFilters={[
          {
            key: 'submittedFrom',
            label: t(`${KEY}.filters.submittedFrom`),
            options: [],
            type: 'date',
          },
          {
            key: 'submittedTo',
            label: t(`${KEY}.filters.submittedTo`),
            options: [],
            type: 'date',
          },
        ]}
        moreActiveCount={filters.moreActiveCount}
        onFilterChange={(key, value) => {
          filters.setFilter(
            key as (typeof FILTER_KEYS)[number],
            key === 'status' && value === '' ? ALL : value
          )
        }}
        isDefaultView={filters.isDefaultView}
        onReset={filters.reset}
      />

      {isError ? (
        <ListError
          message={getErrorMessage(t, error, 'finance.errors.loadList')}
          retryLabel={t('finance.common.retry')}
          onRetry={() => {
            void refetch()
          }}
        />
      ) : (
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(row) => row.id}
          isLoading={isLoading}
          isFetching={isFetching}
          sort={filters.sort}
          onSortChange={filters.setSort}
          onRowClick={openDetail}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={
            filters.isDefaultView ? undefined : (
              <ResetFiltersButton onReset={filters.reset} />
            )
          }
          minWidth={1200}
          page={data?.page ?? filters.page}
          pageSize={data?.pageSize ?? filters.pageSize}
          total={data?.total ?? 0}
          onPageChange={filters.setPage}
          onPageSizeChange={filters.setPageSize}
        />
      )}

      <FinanceDepositDecisionDialog
        decision={decision.target?.decision ?? null}
        deposit={decision.target?.deposit ?? null}
        isSubmitting={decision.isSubmitting}
        onClose={decision.close}
        onConfirm={(value, comment) => {
          void decision.confirm(value, comment)
        }}
      />
    </div>
  )
}

export default FinanceDepositVerificationPage
