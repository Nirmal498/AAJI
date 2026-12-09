import { useMemo } from 'react'

import { useNavigate } from 'react-router-dom'
import { Eye, SquarePen } from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  financeInvoiceDetailPath,
  financeInvoiceEditPath,
} from '@project/Routes/paths'
import { useGetInvoicesQuery } from '@project/Store/Api/finance.api'
import type {
  InvoiceListItem,
  InvoiceQueryArgs,
} from '@project/Types/Features/finance'
import { COMPANY_OPTIONS } from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import {
  CORTAX_STATUS_LABELS,
  formatTaxNumber,
  INVOICE_STATUS_LABELS,
  money,
  toOptions,
} from '@project/Utils/financeLookups'

import { ListError } from '../Shared/DetailStates'
import FinanceListToolbar, {
  ResetFiltersButton,
} from '../Shared/FinanceListToolbar'
import { pickCode, useFinanceListFilters } from '../useFinanceListFilters'

const KEY = 'finance.invoices'
const FILTER_KEYS = ['status', 'cortaxStatus', 'companyId'] as const
const MORE_KEYS = ['companyId'] as const

const FinanceInvoicesPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()
  const filters = useFinanceListFilters(
    FILTER_KEYS,
    'createdAt:desc',
    MORE_KEYS
  )
  const { values } = filters

  const args = useMemo<InvoiceQueryArgs>(() => {
    const result: InvoiceQueryArgs = {
      page: filters.page,
      pageSize: filters.pageSize,
      sort: filters.sort,
    }
    const status = pickCode(INVOICE_STATUS_LABELS, values.status)
    const cortaxStatus = pickCode(CORTAX_STATUS_LABELS, values.cortaxStatus)
    if (filters.q) result.q = filters.q
    if (status) result.status = status
    if (cortaxStatus) result.cortaxStatus = cortaxStatus
    if (values.companyId) result.companyId = values.companyId
    return result
  }, [values, filters.page, filters.pageSize, filters.sort, filters.q])

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetInvoicesQuery(args)

  const openDetail = (row: InvoiceListItem) => {
    void navigate(financeInvoiceDetailPath(row.id))
  }

  const columns: Column<InvoiceListItem>[] = [
    {
      key: 'invoiceNumber',
      header: t(`${KEY}.columns.invoiceNumber`),
      sortable: true,
      className: 'font-medium text-gray-900 whitespace-nowrap',
      cell: (row) => row.invoiceNumber,
    },
    {
      key: 'createdAt',
      header: t(`${KEY}.columns.createdAt`),
      sortable: true,
      cell: (row) => formatDisplayDate(row.createdAt),
    },
    {
      key: 'companyName',
      header: t(`${KEY}.columns.company`),
      sortable: true,
      cell: (row) => row.companyName,
    },
    {
      key: 'deductionNumber',
      header: t(`${KEY}.columns.deduction`),
      cell: (row) => row.deductionNumber,
    },
    {
      key: 'totalAmount',
      header: t(`${KEY}.columns.total`),
      sortable: true,
      className: 'text-right whitespace-nowrap',
      cell: (row) => money(row.totalAmount),
    },
    {
      key: 'taxInvoiceNumber',
      header: t(`${KEY}.columns.taxInvoiceNumber`),
      cell: (row) => (
        <span className="font-mono text-xs whitespace-nowrap">
          {formatTaxNumber(row.taxInvoiceNumber) ?? '–'}
        </span>
      ),
    },
    {
      key: 'status',
      header: t(`${KEY}.columns.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'cortaxStatus',
      header: t(`${KEY}.columns.cortaxStatus`),
      cell: (row) => <StatusBadge status={row.cortaxStatus} />,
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
            label={t(`${KEY}.rowActions.view`, { name: row.invoiceNumber })}
            icon={Eye}
            onClick={() => {
              openDetail(row)
            }}
          />
          <IconButton
            label={
              row.status === 'DRAFT'
                ? t(`${KEY}.rowActions.edit`, { name: row.invoiceNumber })
                : t(`${KEY}.rowActions.editUnavailable`)
            }
            icon={SquarePen}
            tone="warning"
            disabled={row.status !== 'DRAFT'}
            onClick={() => {
              void navigate(financeInvoiceEditPath(row.id))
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
      />

      <FinanceListToolbar
        searchLabel={t(`${KEY}.search`)}
        searchPlaceholder={t(`${KEY}.searchPlaceholder`)}
        query={filters.q}
        onQueryChange={filters.setQuery}
        values={values}
        filters={[
          {
            key: 'status',
            label: t(`${KEY}.filters.status`),
            options: toOptions(t, INVOICE_STATUS_LABELS),
          },
          {
            key: 'cortaxStatus',
            label: t(`${KEY}.filters.cortaxStatus`),
            options: toOptions(t, CORTAX_STATUS_LABELS),
          },
        ]}
        moreFilters={[
          {
            key: 'companyId',
            label: t(`${KEY}.filters.company`),
            options: COMPANY_OPTIONS,
            searchable: true,
          },
        ]}
        moreActiveCount={filters.moreActiveCount}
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
          minWidth={1250}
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

export default FinanceInvoicesPage
