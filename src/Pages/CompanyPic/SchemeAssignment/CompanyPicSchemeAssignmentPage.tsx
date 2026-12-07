import { useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import { ChevronDown, Eye, Pencil, RotateCcw, Search } from 'lucide-react'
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
import { companyPicSchemeAssignmentDetailPath } from '@project/Routes/paths'
import { useGetSchemeAssignmentsQuery } from '@project/Store/Api/companyPic.api'
import type { SchemeAssignmentItem } from '@project/Types/Features/companyPic'
import {
  ADMIN_APPROVAL_LABELS,
  CLASSIFICATION_LABELS,
  FORM_TRACK_LABELS,
  labelOf,
  SCHEME_LABELS,
  type SelectOption,
  toOptions,
} from '@project/Utils/adminLookups'

import {
  ASSIGNMENT_STATUS_LABELS,
  type FilterKey,
  useSchemeAssignmentFilters,
} from './useSchemeAssignmentFilters'

const SEARCH_DEBOUNCE_MS = 300

const KEY = 'companyPic.schemeAssignment'

interface FilterField {
  key: FilterKey
  label: string
  options: SelectOption[]
}

const CompanyPicSchemeAssignmentPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()
  const filters = useSchemeAssignmentFilters()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const [showMore, setShowMore] = useState(filters.moreActiveCount > 0)

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetSchemeAssignmentsQuery(args)

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const primaryFilters: FilterField[] = [
    {
      key: 'status',
      label: t(`${KEY}.filters.status`),
      options: toOptions(t, ASSIGNMENT_STATUS_LABELS),
    },
    {
      key: 'scheme',
      label: t(`${KEY}.filters.scheme`),
      options: toOptions(t, SCHEME_LABELS),
    },
    {
      key: 'formTrack',
      label: t(`${KEY}.filters.formTrack`),
      options: toOptions(t, FORM_TRACK_LABELS),
    },
  ]

  const moreFilters: FilterField[] = [
    {
      key: 'classification',
      label: t(`${KEY}.filters.classification`),
      options: toOptions(t, CLASSIFICATION_LABELS),
    },
    {
      key: 'adminApproval',
      label: t(`${KEY}.filters.adminApproval`),
      options: toOptions(t, ADMIN_APPROVAL_LABELS),
    },
  ]

  const handleSearchChange = (value: string) => {
    setSearchText(value)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      filters.setQuery(value)
    }, SEARCH_DEBOUNCE_MS)
  }

  const handleReset = () => {
    clearTimeout(searchTimer.current)
    setSearchText('')
    filters.reset()
  }

  const openDetail = (row: SchemeAssignmentItem) => {
    void navigate(companyPicSchemeAssignmentDetailPath(row.id))
  }

  const columns: Column<SchemeAssignmentItem>[] = [
    {
      key: 'agentCode',
      header: t(`${KEY}.table.agentCode`),
      sortable: true,
      cell: (row) => row.agentCode,
    },
    {
      key: 'fullName',
      header: t(`${KEY}.table.fullName`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => row.fullName,
    },
    {
      key: 'classification',
      header: t(`${KEY}.table.classification`),
      sortable: true,
      cell: (row) => labelOf(t, CLASSIFICATION_LABELS, row.classification),
    },
    {
      key: 'scheme',
      header: t(`${KEY}.table.scheme`),
      sortable: true,
      cell: (row) => row.scheme ?? '–',
    },
    {
      key: 'competencyLevel',
      header: t(`${KEY}.table.competencyLevel`),
      sortable: true,
      cell: (row) => row.competencyLevel ?? '–',
    },
    {
      key: 'formTrack',
      header: t(`${KEY}.table.formTrack`),
      sortable: true,
      cell: (row) => labelOf(t, FORM_TRACK_LABELS, row.formTrack),
    },
    {
      key: 'uniqueCode',
      header: t(`${KEY}.table.uniqueCode`),
      sortable: true,
      cell: (row) =>
        row.uniqueCode ? (
          <span className="font-mono text-xs">{row.uniqueCode}</span>
        ) : (
          '–'
        ),
    },
    {
      key: 'formCount',
      header: t(`${KEY}.table.forms`),
      sortable: true,
      cell: (row) => row.formCount,
    },
    {
      key: 'status',
      header: t(`${KEY}.table.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'adminApproval',
      header: t(`${KEY}.table.adminApproval`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.adminApproval.status} />,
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
            label={
              row.editable
                ? t(`${KEY}.rowActions.edit`, { name: row.fullName })
                : t(`${KEY}.rowActions.locked`)
            }
            icon={Pencil}
            disabled={!row.editable}
            onClick={() => {
              openDetail(row)
            }}
          />
        </div>
      ),
    },
  ]

  const renderFilter = ({ key, label, options }: FilterField) => (
    <Select
      key={key}
      label={label}
      fullWidth
      options={withAll(options)}
      value={values[key]}
      onChange={(event) => {
        filters.setFilter(key, event.target.value)
      }}
    />
  )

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
          {primaryFilters.map(renderFilter)}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={showMore}
            onClick={() => {
              setShowMore((prev) => !prev)
            }}
          >
            {t('admin.common.moreFilters')}
            {filters.moreActiveCount > 0 && (
              <span className="ml-1.5 rounded-full bg-primary-100 px-1.5 text-xs text-primary-800">
                {filters.moreActiveCount}
              </span>
            )}
            <ChevronDown
              className={`ml-1 h-4 w-4 transition-transform ${showMore ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </Button>
          {!filters.isDefaultView && resetButton}
        </div>

        {showMore && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 md:grid-cols-2 xl:grid-cols-4">
            {moreFilters.map(renderFilter)}
          </div>
        )}
      </div>

      {isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{getErrorMessage(t, error, `${KEY}.errors.loadList`)}</p>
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
          sort={filters.sort}
          onSortChange={filters.setSort}
          onRowClick={openDetail}
          emptyMessage={t(`${KEY}.noData`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={1400}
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

export default CompanyPicSchemeAssignmentPage
