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
import { AppPaths, userDetailPath, userEditPath } from '@project/Routes/paths'
import { useGetSystemUsersQuery } from '@project/Store/Api/systemAdmin.api'
import {
  SYSTEM_ROLE_CODES,
  type SystemUser,
  USER_STATUSES,
} from '@project/Types/Features/systemAdmin'

import { type FilterKey, useUsersFilters } from './useUsersFilters'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'admin.users'

const UsersListPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()
  const filters = useUsersFilters()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetSystemUsersQuery(args)

  const all = { value: '', label: t('admin.common.all') }
  const filterFields: {
    key: FilterKey
    label: string
    options: { value: string; label: string }[]
  }[] = [
    {
      key: 'role',
      label: t(`${KEY}.fields.role`),
      options: [
        all,
        ...SYSTEM_ROLE_CODES.map((code) => ({
          value: code,
          label: t(`roles.${code}`),
        })),
      ],
    },
    {
      key: 'status',
      label: t(`${KEY}.fields.status`),
      options: [
        all,
        ...USER_STATUSES.map((status) => ({
          value: status,
          label: t(`admin.status.${status}`),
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

  const columns: Column<SystemUser>[] = [
    {
      key: 'name',
      header: t(`${KEY}.fields.name`),
      sortable: true,
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      key: 'email',
      header: t(`${KEY}.fields.email`),
      sortable: true,
      cell: (row) => row.email,
    },
    {
      key: 'role',
      header: t(`${KEY}.fields.role`),
      sortable: true,
      cell: (row) => t(`roles.${row.role}`),
    },
    {
      key: 'companyName',
      header: t(`${KEY}.fields.companyName`),
      sortable: true,
      cell: (row) => row.companyName ?? '–',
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
              void navigate(userDetailPath(row.id))
            }}
          />
          <IconButton
            label={t('admin.common.edit')}
            icon={Pencil}
            onClick={() => {
              void navigate(userEditPath(row.id))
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
              void navigate(AppPaths.ADMIN_SYSTEM_USER_NEW)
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
            void navigate(userDetailPath(row.id))
          }}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={900}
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

export default UsersListPage
