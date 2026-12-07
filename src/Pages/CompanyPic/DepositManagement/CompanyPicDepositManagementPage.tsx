import { useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import { Eye, RotateCcw, Search } from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import { useAppTranslation } from '@project/i18n'
import { companyPicDepositDetailPath } from '@project/Routes/paths'
import { useGetDepositsQuery } from '@project/Store/Api/companyPic.api'
import type { DepositListItem } from '@project/Types/Features/companyPic'
import type { SelectOption } from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import { formatCurrency } from '@project/Utils/stringUtils'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'companyPic.depositManagement'

interface FilterField {
  label: string
  options: SelectOption[]
}

const CompanyPicDepositManagementPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()

  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sort, setSort] = useState('submittedDate:desc')
  const [statusFilter, setStatusFilter] = useState('')
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  const { data, isLoading, isFetching, isError, refetch } = useGetDepositsQuery(
    {
      page,
      pageSize,
      q: searchText,
      status: statusFilter as any,
      sort,
    }
  )

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const primaryFilters: FilterField[] = [
    {
      label: t(`${KEY}.filters.status`),
      options: [
        { value: 'DRAFT', label: t('admin.lookups.depositStatus.DRAFT') },
        {
          value: 'SUBMITTED',
          label: t('admin.lookups.depositStatus.SUBMITTED'),
        },
        { value: 'APPROVED', label: t('admin.lookups.depositStatus.APPROVED') },
        { value: 'REJECTED', label: t('admin.lookups.depositStatus.REJECTED') },
      ],
    },
  ]

  const handleSearchChange = (value: string) => {
    setSearchText(value)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      setPage(1)
    }, SEARCH_DEBOUNCE_MS)
  }

  const handleReset = () => {
    clearTimeout(searchTimer.current)
    setSearchText('')
    setStatusFilter('')
    setPage(1)
  }

  const openDetail = (row: DepositListItem) => {
    void navigate(companyPicDepositDetailPath(row.id))
  }

  const columns: Column<DepositListItem>[] = [
    {
      key: 'batchNumber',
      header: t(`${KEY}.table.batchNumber`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => row.batchNumber,
    },
    {
      key: 'submittedDate',
      header: t(`${KEY}.table.submittedDate`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.submittedDate),
    },
    {
      key: 'amount',
      header: t(`${KEY}.table.amount`),
      sortable: true,
      cell: (row) => formatCurrency(row.amount, 'IDR'),
    },
    {
      key: 'status',
      header: t(`${KEY}.table.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'remark',
      header: t(`${KEY}.table.remark`),
      cell: (row) => row.remark || '-',
    },
    {
      key: 'actions',
      header: t(`${KEY}.table.actions`),
      stickyRight: true,
      cell: (row) => (
        <IconButton
          label={t(`${KEY}.rowActions.view`, { name: row.batchNumber })}
          icon={Eye}
          onClick={() => {
            openDetail(row)
          }}
        />
      ),
    },
  ]

  const isFilterActive = statusFilter !== ''
  const resetButton = (
    <Button variant="ghost" size="sm" onClick={handleReset}>
      <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
      {t('admin.common.resetFilters')}
    </Button>
  )

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
      />

      {/* Search + filters */}
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Input
              label={t(`${KEY}.search`)}
              type="search"
              fullWidth
              placeholder={t(`${KEY}.searchPlaceholder`)}
              value={searchText}
              className="pl-9"
              onChange={(event) => {
                handleSearchChange(event.target.value)
              }}
            />
            <Search
              className="pointer-events-none absolute bottom-2.5 left-3 h-4 w-4 text-gray-400"
              aria-hidden="true"
            />
          </div>
          {primaryFilters.map((filter, idx) => (
            <Select
              key={idx}
              label={filter.label}
              fullWidth
              options={withAll(filter.options)}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
            />
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {!isFilterActive ? null : resetButton}
        </div>
      </div>

      {isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>Error loading deposits</p>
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
      ) : (
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(row) => row.id}
          isLoading={isLoading}
          isFetching={isFetching}
          sort={sort}
          onSortChange={setSort}
          onRowClick={openDetail}
          emptyMessage={t(`${KEY}.noData`)}
          emptyAction={isFilterActive ? resetButton : undefined}
          minWidth={900}
          page={page}
          pageSize={pageSize}
          total={data?.total ?? 0}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}
    </div>
  )
}

export default CompanyPicDepositManagementPage
