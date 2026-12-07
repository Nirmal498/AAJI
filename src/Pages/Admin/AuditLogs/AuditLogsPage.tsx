import { useRef, useState } from 'react'

import { RotateCcw, Search } from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import PageHeader from '@project/Components/Admin/PageHeader'
import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  useGetAuditLogsQuery,
  useGetLogUsersQuery,
} from '@project/Store/Api/systemAdmin.api'
import {
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
  type AuditLogEntry,
  LOG_ROLE_CODES,
} from '@project/Types/Features/logs'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'

import { type FilterKey, useAuditLogsFilters } from './useAuditLogsFilters'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'admin.auditLogs'
const DASH = '–'

/** Read-only audit trail of registrations, approvals and records. */
const AuditLogsPage: React.FC = () => {
  const { t } = useAppTranslation()
  const filters = useAuditLogsFilters()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAuditLogsQuery(args)
  const { data: users = [] } = useGetLogUsersQuery('audit')

  const all = { value: '', label: t('admin.common.all') }
  const filterFields: {
    key: FilterKey
    label: string
    options: { value: string; label: string }[]
  }[] = [
    {
      key: 'userId',
      label: t(`${KEY}.fields.user`),
      options: [
        all,
        ...users.map(({ userId, userName }) => ({
          value: userId,
          label: userName,
        })),
      ],
    },
    {
      key: 'role',
      label: t(`${KEY}.fields.role`),
      options: [
        all,
        ...LOG_ROLE_CODES.map((code) => ({
          value: code,
          label: t(`roles.${code}`),
        })),
      ],
    },
    {
      key: 'action',
      label: t(`${KEY}.fields.action`),
      options: [
        all,
        ...AUDIT_ACTIONS.map((code) => ({
          value: code,
          label: t(`${KEY}.actions.${code}`),
        })),
      ],
    },
    {
      key: 'entityType',
      label: t(`${KEY}.fields.entityType`),
      options: [
        all,
        ...AUDIT_ENTITY_TYPES.map((code) => ({
          value: code,
          label: t(`${KEY}.entityTypes.${code}`),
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

  const columns: Column<AuditLogEntry>[] = [
    {
      key: 'timestamp',
      header: t(`${KEY}.fields.timestamp`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDateTime(row.timestamp),
    },
    {
      key: 'userName',
      header: t(`${KEY}.fields.user`),
      sortable: true,
      cell: (row) => <span className="font-medium">{row.userName}</span>,
    },
    {
      key: 'role',
      header: t(`${KEY}.fields.role`),
      sortable: true,
      cell: (row) => t(`roles.${row.role}`),
    },
    {
      key: 'action',
      header: t(`${KEY}.fields.action`),
      sortable: true,
      cell: (row) => t(`${KEY}.actions.${row.action}`),
    },
    {
      key: 'entityType',
      header: t(`${KEY}.fields.entityType`),
      sortable: true,
      cell: (row) => t(`${KEY}.entityTypes.${row.entityType}`),
    },
    {
      key: 'entityId',
      header: t(`${KEY}.fields.entityId`),
      sortable: true,
      cell: (row) => row.entityId,
    },
    {
      key: 'oldValue',
      header: t(`${KEY}.fields.oldValue`),
      cell: (row) => row.oldValue ?? DASH,
    },
    {
      key: 'newValue',
      header: t(`${KEY}.fields.newValue`),
      cell: (row) => row.newValue ?? DASH,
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
          <Input
            label={t('admin.logs.dateFrom')}
            type="date"
            fullWidth
            value={values.dateFrom}
            max={values.dateTo || undefined}
            onChange={(event) => {
              filters.setFilter('dateFrom', event.target.value)
            }}
          />
          <Input
            label={t('admin.logs.dateTo')}
            type="date"
            fullWidth
            value={values.dateTo}
            min={values.dateFrom || undefined}
            onChange={(event) => {
              filters.setFilter('dateTo', event.target.value)
            }}
          />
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
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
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

export default AuditLogsPage
