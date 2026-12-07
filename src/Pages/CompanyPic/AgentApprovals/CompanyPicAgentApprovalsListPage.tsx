import { useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import { Eye, History as HistoryIcon, RotateCcw, Search } from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { companyPicAgentApprovalDetailPath } from '@project/Routes/paths'
import { useGetCompanyPicAgentApprovalsQuery } from '@project/Store/Api/companyPic.api'
import type { CompanyPicAgentApprovalListItem } from '@project/Types/Features/companyPic'
import type { SelectOption } from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'

import HistoryDialog from './HistoryDialog'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'companyPic.agentApprovals'

interface FilterField {
  label: string
  options: SelectOption[]
}

const CompanyPicAgentApprovalsListPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()

  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sort, setSort] = useState('submittedAt:desc')
  const [picApprovalFilter, setPicApprovalFilter] = useState('')
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  const [historyTarget, setHistoryTarget] =
    useState<CompanyPicAgentApprovalListItem | null>(null)

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetCompanyPicAgentApprovalsQuery({
      page,
      pageSize,
      q: searchText,
      picApproval: picApprovalFilter as any,
      sort,
    })

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const primaryFilters: FilterField[] = [
    {
      label: t(`${KEY}.filters.status`),
      options: [
        {
          value: 'PENDING',
          label: t('admin.lookups.approvalStatus.PENDING'),
        },
        {
          value: 'APPROVED',
          label: t('admin.lookups.approvalStatus.APPROVED'),
        },
        {
          value: 'REJECTED',
          label: t('admin.lookups.approvalStatus.REJECTED'),
        },
        {
          value: 'RETURNED',
          label: t('admin.lookups.approvalStatus.RETURNED'),
        },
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
    setPicApprovalFilter('')
    setPage(1)
  }

  const openDetail = (row: CompanyPicAgentApprovalListItem) => {
    void navigate(companyPicAgentApprovalDetailPath(row.id))
  }

  const columns: Column<CompanyPicAgentApprovalListItem>[] = [
    {
      key: 'sequenceNumber',
      header: t(`${KEY}.table.sequenceNumber`),
      sortable: true,
      cell: (row) => `#${row.sequenceNumber}`,
    },
    {
      key: 'fullName',
      header: t(`${KEY}.table.fullName`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => row.fullName,
    },
    {
      key: 'agentCode',
      header: t(`${KEY}.table.agentCode`),
      sortable: true,
      cell: (row) => row.agentCode,
    },
    {
      key: 'position',
      header: t(`${KEY}.table.position`),
      sortable: true,
      cell: (row) => t(`admin.lookups.position.${row.position}`),
    },
    {
      key: 'picApproval',
      header: t(`${KEY}.table.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.picApproval.status} />,
    },
    {
      key: 'submittedAt',
      header: t(`${KEY}.table.submittedAt`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.submittedAt),
    },
    {
      key: 'actions',
      header: t(`${KEY}.table.actions`),
      stickyRight: true,
      cell: (row) => (
        <div
          className="flex items-center gap-0.5"
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          <IconButton
            label={t(`${KEY}.rowActions.view`, { name: row.fullName })}
            icon={Eye}
            onClick={() => {
              openDetail(row)
            }}
          />
          <IconButton
            label={t(`${KEY}.rowActions.history`, { name: row.fullName })}
            icon={HistoryIcon}
            onClick={() => {
              setHistoryTarget(row)
            }}
          />
        </div>
      ),
    },
  ]

  const renderFilter = ({ label, options }: FilterField) => (
    <Select
      label={label}
      fullWidth
      options={withAll(options)}
      value={picApprovalFilter}
      onChange={(event) => {
        setPicApprovalFilter(event.target.value)
        setPage(1)
      }}
    />
  )

  const isFilterActive = picApprovalFilter !== ''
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
            <div key={idx}>{renderFilter(filter)}</div>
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
          minWidth={1100}
          page={page}
          pageSize={pageSize}
          total={data?.total ?? 0}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      {/* History Dialog */}
      {historyTarget && (
        <HistoryDialog
          isOpen
          candidate={historyTarget}
          onClose={() => {
            setHistoryTarget(null)
          }}
        />
      )}
    </div>
  )
}

export default CompanyPicAgentApprovalsListPage
