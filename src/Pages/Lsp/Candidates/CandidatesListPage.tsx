import { useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import { ChevronDown, ListChecks, RotateCcw, Search } from 'lucide-react'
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
import { lspCandidateDetailPath } from '@project/Routes/paths'
import {
  useGetCandidatesQuery,
  useGetSchedulesQuery,
} from '@project/Store/Api/lsp.api'
import {
  useGetAssessorsQuery,
  useGetCompaniesQuery,
} from '@project/Store/Api/masterData.api'
import type { LspCandidateListItem } from '@project/Types/Features/lsp'
import {
  FORM_TRACK_LABELS,
  labelOf,
  SCHEME_LABELS,
  type SelectOption,
  toOptions,
} from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  LSP_CANDIDATE_STATUS_LABELS,
  LSP_CANDIDATE_STEP_LABELS,
  lspOptions,
} from '@project/Utils/lspLookups'

import { CANDIDATE_STEP_NUMBERS } from './candidateSteps'
import { type FilterKey, useCandidateFilters } from './useCandidateFilters'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'lsp.candidates'
const LOOKUP_ARGS = { page: 1, pageSize: 100, sort: 'name:asc' }

interface FilterField {
  key: FilterKey
  label: string
  options: SelectOption[]
  searchable?: boolean
}

const CandidatesListPage: React.FC = () => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const filters = useCandidateFilters()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const [showMore, setShowMore] = useState(filters.moreActiveCount > 0)

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetCandidatesQuery(args)

  // Filter lookups: read-only reference data
  const { data: schedules } = useGetSchedulesQuery({
    ...LOOKUP_ARGS,
    sort: 'scheduleCode:asc',
  })
  const { data: companies } = useGetCompaniesQuery(LOOKUP_ARGS)
  const { data: assessors } = useGetAssessorsQuery(LOOKUP_ARGS)

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const stageOptions: SelectOption[] = CANDIDATE_STEP_NUMBERS.map((step) => ({
    value: String(step),
    label: `${String(step)}. ${t(LSP_CANDIDATE_STEP_LABELS[step])}`,
  }))

  const primaryFilters: FilterField[] = [
    {
      key: 'stage',
      label: t(`${KEY}.filters.stage`),
      options: stageOptions,
      searchable: true,
    },
    {
      key: 'overallStatus',
      label: t(`${KEY}.filters.overallStatus`),
      options: lspOptions(t, LSP_CANDIDATE_STATUS_LABELS),
    },
  ]

  const moreFilters: FilterField[] = [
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
    {
      key: 'companyId',
      label: t(`${KEY}.filters.company`),
      options: (companies?.data ?? []).map((company) => ({
        value: company.id,
        label: company.name,
      })),
      searchable: true,
    },
    {
      key: 'scheduleId',
      label: t(`${KEY}.filters.schedule`),
      options: (schedules?.data ?? []).map((schedule) => ({
        value: schedule.id,
        label: `${schedule.scheduleCode} - ${schedule.name}`,
      })),
      searchable: true,
    },
    {
      key: 'assessorId',
      label: t(`${KEY}.filters.assessor`),
      options: (assessors?.data ?? []).map((assessor) => ({
        value: assessor.id,
        label: assessor.name,
      })),
      searchable: true,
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

  const openTimeline = (row: LspCandidateListItem) => {
    void navigate(lspCandidateDetailPath(row.id))
  }

  const columns: Column<LspCandidateListItem>[] = [
    {
      key: 'fullName',
      header: t(`${KEY}.columns.fullName`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => row.fullName,
    },
    {
      key: 'agentCode',
      header: t(`${KEY}.columns.agentCode`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => row.agentCode,
    },
    {
      key: 'companyName',
      header: t(`${KEY}.columns.companyName`),
      sortable: true,
      cell: (row) => row.companyName,
    },
    {
      key: 'scheme',
      header: t(`${KEY}.columns.scheme`),
      sortable: true,
      cell: (row) => row.scheme,
    },
    {
      key: 'formTrack',
      header: t(`${KEY}.columns.formTrack`),
      sortable: true,
      cell: (row) => labelOf(t, FORM_TRACK_LABELS, row.formTrack),
    },
    {
      key: 'currentStep',
      header: t(`${KEY}.columns.currentStage`),
      sortable: true,
      cell: (row) =>
        t(`${KEY}.stageWithNumber`, {
          step: row.currentStep,
          name: t(LSP_CANDIDATE_STEP_LABELS[row.currentStep]),
        }),
    },
    {
      key: 'scheduleCode',
      header: t(`${KEY}.columns.schedule`),
      sortable: true,
      cell: (row) =>
        row.scheduleCode ? (
          <div>
            <div className="font-mono text-xs whitespace-nowrap">
              {row.scheduleCode}
            </div>
            <div className="text-xs whitespace-nowrap text-gray-500">
              {formatDisplayDate(row.sessionDate)}
            </div>
          </div>
        ) : (
          '–'
        ),
    },
    {
      key: 'assessorName',
      header: t(`${KEY}.columns.assessor`),
      sortable: true,
      cell: (row) => row.assessorName ?? '–',
    },
    {
      key: 'overallStatus',
      header: t(`${KEY}.columns.overallStatus`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.overallStatus} />,
    },
    {
      key: 'updatedAt',
      header: t(`${KEY}.columns.updatedAt`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDateTime(row.updatedAt),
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
            label={t(`${KEY}.rowActions.viewTimeline`, { name: row.fullName })}
            icon={ListChecks}
            onClick={() => {
              openTimeline(row)
            }}
          />
        </div>
      ),
    },
  ]

  const renderFilter = ({ key, label, options, searchable }: FilterField) =>
    searchable ? (
      <Select
        searchable
        key={key}
        id={`filter-${key}`}
        label={label}
        fullWidth
        options={withAll(options)}
        value={values[key]}
        onChange={(value) => {
          filters.setFilter(key, value)
        }}
      />
    ) : (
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

      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-3">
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
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 md:grid-cols-2 xl:grid-cols-3">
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
            {t('admin.common.retry')}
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
          onRowClick={openTimeline}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={1500}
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

export default CandidatesListPage
