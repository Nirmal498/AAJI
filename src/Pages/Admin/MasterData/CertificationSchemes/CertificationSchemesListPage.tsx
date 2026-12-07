import { useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import { Eye, Pencil, Plus, RotateCcw, Search } from 'lucide-react'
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
import {
  AppPaths,
  certificationSchemeDetailPath,
  certificationSchemeEditPath,
} from '@project/Routes/paths'
import {
  useGetCertificationSchemesQuery,
  useGetCompetencyLevelsQuery,
} from '@project/Store/Api/masterData.api'
import {
  CERTIFICATION_SCHEME_STATUSES,
  type CertificationScheme,
} from '@project/Types/Features/masterData'

import {
  type FilterKey,
  useCertificationSchemesFilters,
} from './useCertificationSchemesFilters'

const SEARCH_DEBOUNCE_MS = 300
const LEVEL_OPTIONS_PAGE_SIZE = 100
const KEY = 'admin.certificationSchemes'

const CertificationSchemesListPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()
  const filters = useCertificationSchemesFilters()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetCertificationSchemesQuery(args)

  const { data: levels } = useGetCompetencyLevelsQuery({
    page: 1,
    pageSize: LEVEL_OPTIONS_PAGE_SIZE,
    sort: 'name:asc',
  })

  const all = { value: '', label: t('admin.common.all') }
  const filterFields: {
    key: FilterKey
    label: string
    options: { value: string; label: string }[]
  }[] = [
    {
      key: 'status',
      label: t(`${KEY}.fields.status`),
      options: [
        all,
        ...CERTIFICATION_SCHEME_STATUSES.map((status) => ({
          value: status,
          label: t(`admin.status.${status}`),
        })),
      ],
    },
    {
      key: 'competencyLevelId',
      label: t(`${KEY}.fields.competencyLevelId`),
      options: [
        all,
        ...(levels?.data ?? []).map((level) => ({
          value: level.id,
          label: level.name,
        })),
      ],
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

  const columns: Column<CertificationScheme>[] = [
    {
      key: 'name',
      header: t(`${KEY}.fields.name`),
      sortable: true,
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: 'competencyLevelName',
      header: t(`${KEY}.fields.competencyLevelId`),
      sortable: true,
      cell: (row) => row.competencyLevelName,
    },
    {
      key: 'status',
      header: t(`${KEY}.fields.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t('admin.common.actions'),
      stickyRight: true,
      cell: (row) => (
        <div
          className="flex items-center gap-0.5"
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          <IconButton
            label={t('admin.common.view')}
            icon={Eye}
            onClick={() => {
              void navigate(certificationSchemeDetailPath(row.id))
            }}
          />
          <IconButton
            label={t('admin.common.edit')}
            icon={Pencil}
            onClick={() => {
              void navigate(certificationSchemeEditPath(row.id))
            }}
          />
        </div>
      ),
    },
  ]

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
        actions={
          <Button
            size="sm"
            onClick={() => {
              void navigate(AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEME_NEW)
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.add`)}
          </Button>
        }
      />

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
          {filterFields.map(({ key, label, options }) => (
            <Select
              key={key}
              label={label}
              fullWidth
              options={options}
              value={values[key]}
              onChange={(event) => {
                filters.setFilter(key, event.target.value)
              }}
            />
          ))}
          {!filters.isDefaultView && <div>{resetButton}</div>}
        </div>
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
          onRowClick={(row) => {
            void navigate(certificationSchemeDetailPath(row.id))
          }}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={620}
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

export default CertificationSchemesListPage
