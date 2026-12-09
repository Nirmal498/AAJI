import { useMemo } from 'react'

import { useNavigate } from 'react-router-dom'
import { Eye, FileText, Plus } from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  financeDeductionDetailPath,
  financeInvoiceDetailPath,
  financeNewDeductionPath,
} from '@project/Routes/paths'
import {
  useGetCompanyAccountsQuery,
  useGetDeductionsQuery,
} from '@project/Store/Api/finance.api'
import type {
  DeductionListItem,
  DeductionQueryArgs,
} from '@project/Types/Features/finance'
import { COMPANY_OPTIONS } from '@project/Utils/adminLookups'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import { money } from '@project/Utils/financeLookups'

import { ListError } from '../Shared/DetailStates'
import FinanceListToolbar, {
  ResetFiltersButton,
} from '../Shared/FinanceListToolbar'
import { useFinanceListFilters } from '../useFinanceListFilters'

import CompanyAccountsTable from './CompanyAccountsTable'

const KEY = 'finance.feeDeductions'
const FILTER_KEYS = ['companyId'] as const

const FinanceFeeDeductionsPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()
  const filters = useFinanceListFilters(FILTER_KEYS, 'processedAt:desc')
  const { values } = filters

  const accounts = useGetCompanyAccountsQuery()

  const args = useMemo<DeductionQueryArgs>(() => {
    const result: DeductionQueryArgs = {
      page: filters.page,
      pageSize: filters.pageSize,
      sort: filters.sort,
    }
    if (filters.q) result.q = filters.q
    if (values.companyId) result.companyId = values.companyId
    return result
  }, [values, filters.page, filters.pageSize, filters.sort, filters.q])

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetDeductionsQuery(args)

  const openDetail = (row: DeductionListItem) => {
    void navigate(financeDeductionDetailPath(row.id))
  }

  const columns: Column<DeductionListItem>[] = [
    {
      key: 'deductionNumber',
      header: t(`${KEY}.columns.deductionNumber`),
      sortable: true,
      className: 'font-medium text-gray-900 whitespace-nowrap',
      cell: (row) => row.deductionNumber,
    },
    {
      key: 'processedAt',
      header: t(`${KEY}.columns.processedAt`),
      sortable: true,
      cell: (row) => formatDisplayDateTime(row.processedAt),
    },
    {
      key: 'companyName',
      header: t(`${KEY}.columns.company`),
      sortable: true,
      cell: (row) => row.companyName,
    },
    {
      key: 'candidateCount',
      header: t(`${KEY}.columns.candidates`),
      sortable: true,
      className: 'text-right',
      cell: (row) => row.candidateCount,
    },
    {
      key: 'amount',
      header: t(`${KEY}.columns.amount`),
      sortable: true,
      className: 'text-right whitespace-nowrap',
      cell: (row) => money(row.amount),
    },
    {
      key: 'invoiceNumber',
      header: t(`${KEY}.columns.invoice`),
      cell: (row) => row.invoiceNumber,
    },
    {
      key: 'processedBy',
      header: t(`${KEY}.columns.processedBy`),
      cell: (row) => row.processedBy,
    },
    {
      key: 'actions',
      header: t(`${KEY}.columns.actions`),
      stickyRight: true,
      cell: (row) => (
        <div
          className="flex items-center gap-0.5"
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          <IconButton
            label={t(`${KEY}.rowActions.view`, { name: row.deductionNumber })}
            icon={Eye}
            onClick={() => {
              openDetail(row)
            }}
          />
          <IconButton
            label={t(`${KEY}.rowActions.invoice`, { name: row.invoiceNumber })}
            icon={FileText}
            onClick={() => {
              void navigate(financeInvoiceDetailPath(row.invoiceId))
            }}
          />
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
        actions={
          <Button
            onClick={() => {
              void navigate(financeNewDeductionPath())
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.new`)}
          </Button>
        }
      />

      <SectionCard title={t(`${KEY}.accounts.title`)} className="mb-4">
        <p className="mb-3 text-sm text-gray-600">
          {t(`${KEY}.accounts.description`)}
        </p>
        {accounts.isError ? (
          <ListError
            message={getErrorMessage(
              t,
              accounts.error,
              'finance.errors.loadList'
            )}
            retryLabel={t('finance.common.retry')}
            onRetry={() => {
              void accounts.refetch()
            }}
          />
        ) : accounts.data ? (
          <CompanyAccountsTable accounts={accounts.data} />
        ) : (
          <div className="h-32 animate-pulse rounded bg-gray-100" />
        )}
      </SectionCard>

      <h2 className="mb-3 text-base font-semibold text-gray-900">
        {t(`${KEY}.historyTitle`)}
      </h2>

      <FinanceListToolbar
        searchLabel={t(`${KEY}.search`)}
        searchPlaceholder={t(`${KEY}.searchPlaceholder`)}
        query={filters.q}
        onQueryChange={filters.setQuery}
        values={values}
        filters={[
          {
            key: 'companyId',
            label: t(`${KEY}.filters.company`),
            options: COMPANY_OPTIONS,
            searchable: true,
          },
        ]}
        onFilterChange={(key, value) => {
          filters.setFilter(key as (typeof FILTER_KEYS)[number], value)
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
          minWidth={1100}
          page={data?.page ?? filters.page}
          pageSize={data?.pageSize ?? filters.pageSize}
          total={data?.total ?? 0}
          onPageChange={filters.setPage}
          onPageSizeChange={filters.setPageSize}
        />
      )}
    </div>
  )
}

export default FinanceFeeDeductionsPage
