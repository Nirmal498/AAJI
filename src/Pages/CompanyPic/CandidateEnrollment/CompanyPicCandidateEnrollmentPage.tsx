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
import { companyPicCandidateEnrollmentDetailPath } from '@project/Routes/paths'
import { useGetEnrollmentsQuery } from '@project/Store/Api/companyPic.api'
import type { EnrollmentListItem } from '@project/Types/Features/companyPic'
import type { SelectOption } from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'companyPic.candidateEnrollment'

interface FilterField {
  label: string
  options: SelectOption[]
}

const CompanyPicCandidateEnrollmentPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()

  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [sort, setSort] = useState('enrollmentDate:desc')
  const [schemeFilter, setSchemeFilter] = useState('')
  const [levelFilter, setLevelFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  const { data, isLoading, isFetching, isError, refetch } =
    useGetEnrollmentsQuery({
      page,
      pageSize,
      q: searchText,
      scheme: schemeFilter as any,
      competencyLevel: levelFilter as any,
      status: statusFilter as any,
      sort,
    })

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const primaryFilters: FilterField[] = [
    {
      label: t(`${KEY}.filters.scheme`),
      options: [
        { value: 'JIWA', label: t('admin.lookups.scheme.JIWA') },
        { value: 'KESEHATAN', label: t('admin.lookups.scheme.KESEHATAN') },
        { value: 'UMUM', label: t('admin.lookups.scheme.UMUM') },
      ],
    },
    {
      label: t(`${KEY}.filters.competencyLevel`),
      options: [
        { value: 'JK3', label: 'JK3' },
        { value: 'JK4', label: 'JK4' },
      ],
    },
    {
      label: t(`${KEY}.filters.status`),
      options: [
        {
          value: 'ELIGIBLE',
          label: t('admin.lookups.enrollmentStatus.ELIGIBLE'),
        },
        {
          value: 'ENROLLED',
          label: t('admin.lookups.enrollmentStatus.ENROLLED'),
        },
        {
          value: 'PENDING',
          label: t('admin.lookups.enrollmentStatus.PENDING'),
        },
        {
          value: 'COMPLETED',
          label: t('admin.lookups.enrollmentStatus.COMPLETED'),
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
    setSchemeFilter('')
    setLevelFilter('')
    setStatusFilter('')
    setPage(1)
  }

  const openDetail = (row: EnrollmentListItem) => {
    void navigate(companyPicCandidateEnrollmentDetailPath(row.id))
  }

  const columns: Column<EnrollmentListItem>[] = [
    {
      key: 'candidateName',
      header: t(`${KEY}.table.candidateName`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => row.candidateName,
    },
    {
      key: 'agentCode',
      header: t(`${KEY}.table.agentCode`),
      sortable: true,
      cell: (row) => row.agentCode,
    },
    {
      key: 'scheme',
      header: t(`${KEY}.table.scheme`),
      sortable: true,
      cell: (row) => t(`admin.lookups.scheme.${row.scheme}`),
    },
    {
      key: 'competencyLevel',
      header: t(`${KEY}.table.competencyLevel`),
      sortable: true,
      cell: (row) => row.competencyLevel,
    },
    {
      key: 'enrollmentDate',
      header: t(`${KEY}.table.enrollmentDate`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.enrollmentDate),
    },
    {
      key: 'status',
      header: t(`${KEY}.table.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t(`${KEY}.table.actions`),
      stickyRight: true,
      cell: (row) => (
        <IconButton
          label={t(`${KEY}.rowActions.view`, { name: row.candidateName })}
          icon={Eye}
          onClick={() => {
            openDetail(row)
          }}
        />
      ),
    },
  ]

  const renderFilter = ({ label, options }: FilterField, idx: number) => {
    let value = ''
    let onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void = () => {}

    if (idx === 0) {
      value = schemeFilter
      onChange = (e) => {
        setSchemeFilter(e.target.value)
        setPage(1)
      }
    } else if (idx === 1) {
      value = levelFilter
      onChange = (e) => {
        setLevelFilter(e.target.value)
        setPage(1)
      }
    } else {
      value = statusFilter
      onChange = (e) => {
        setStatusFilter(e.target.value)
        setPage(1)
      }
    }

    return (
      <Select
        label={label}
        fullWidth
        options={withAll(options)}
        value={value}
        onChange={onChange}
      />
    )
  }

  const isFilterActive =
    schemeFilter !== '' || levelFilter !== '' || statusFilter !== ''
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
            <div key={idx}>{renderFilter(filter, idx)}</div>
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
          <p>Error loading enrollments</p>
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
    </div>
  )
}

export default CompanyPicCandidateEnrollmentPage
