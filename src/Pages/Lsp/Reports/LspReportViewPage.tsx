import { useRef, useState } from 'react'

import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  FileSpreadsheet,
  FileText,
  RotateCcw,
  Search,
} from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import PageHeader from '@project/Components/Admin/PageHeader'
import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths } from '@project/Routes/paths'
import { useGetLspReportQuery } from '@project/Store/Api/lsp.api'
import type { ReportRow } from '@project/Types/Features/admin'
import type { LspReportKey } from '@project/Types/Features/lsp'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import { LSP_CANDIDATE_STEP_LABELS } from '@project/Utils/lspLookups'
import { showWarningToast } from '@project/Utils/notificationPopup'

import {
  getLspReportDefinition,
  type ReportColumn,
  type ReportDefinition,
} from './reportConfig'
import { useReportFilters } from './useReportFilters'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'lsp.reports'

type Translate = ReturnType<typeof useAppTranslation>['t']

const renderCell = (
  t: Translate,
  { field, type }: ReportColumn,
  row: ReportRow
): React.ReactNode => {
  const value = row[field]
  if (value === null || value === undefined || value === '') return '–'
  switch (type) {
    case 'date':
      return formatDisplayDate(String(value))
    case 'code':
      return t(`${KEY}.values.${field}.${String(value)}`)
    case 'status':
      return t(`admin.status.${String(value)}`)
    case 'step':
      return t(
        LSP_CANDIDATE_STEP_LABELS[
          Number(value) as keyof typeof LSP_CANDIDATE_STEP_LABELS
        ]
      )
    case 'percent':
      return `${String(value)}%`
    case 'mono':
      return <span className="font-mono text-xs">{value}</span>
    default:
      return value
  }
}

interface ReportViewProps {
  definition: ReportDefinition
}

const ReportView: React.FC<ReportViewProps> = ({ definition }) => {
  const { t } = useAppTranslation()
  const { key, columns, dateField, defaultSort } = definition
  const filters = useReportFilters(key, defaultSort, dateField !== null)

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetLspReportQuery(filters.args)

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

  // The prototype has no export backend: tell the user instead of faking a file.
  const handleExport = (format: 'pdf' | 'excel') => {
    showWarningToast(t(`${KEY}.exportUnavailable.${format}`))
  }

  const tableColumns: Column<ReportRow>[] = columns.map((column) => ({
    key: column.field,
    header: t(`${KEY}.columns.${column.field}`),
    sortable: true,
    className: column.type === 'number' ? 'text-right' : '',
    cell: (row) => renderCell(t, column, row),
  }))

  const resetButton = (
    <Button variant="ghost" size="sm" onClick={handleReset}>
      <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
      {t('admin.common.resetFilters')}
    </Button>
  )

  return (
    <div>
      <Link
        to={AppPaths.LSP_REPORTS}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t(`${KEY}.back`)}
      </Link>

      <PageHeader
        title={t(`${KEY}.items.${key}`)}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                handleExport('pdf')
              }}
            >
              <FileText className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {t(`${KEY}.exportPdf`)}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                handleExport('excel')
              }}
            >
              <FileSpreadsheet className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {t(`${KEY}.exportExcel`)}
            </Button>
          </>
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
          {dateField !== null && (
            <>
              <Input
                label={t(`${KEY}.dateFrom`)}
                type="date"
                fullWidth
                value={filters.dateFrom}
                max={filters.dateTo || undefined}
                onChange={(event) => {
                  filters.setDateFrom(event.target.value)
                }}
              />
              <Input
                label={t(`${KEY}.dateTo`)}
                type="date"
                fullWidth
                value={filters.dateTo}
                min={filters.dateFrom || undefined}
                onChange={(event) => {
                  filters.setDateTo(event.target.value)
                }}
              />
            </>
          )}
          {!filters.isDefaultView && <div>{resetButton}</div>}
        </div>
      </div>

      {isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{getErrorMessage(t, error, `${KEY}.errors.loadReport`)}</p>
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
          columns={tableColumns}
          rows={data?.data ?? []}
          getRowId={(row) => row.id}
          isLoading={isLoading}
          isFetching={isFetching}
          sort={filters.sort}
          onSortChange={filters.setSort}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={Math.max(720, columns.length * 150)}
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

const LspReportViewPage: React.FC = () => {
  const { reportKey } = useParams<{ reportKey: LspReportKey }>()
  const { t } = useAppTranslation()
  const definition = getLspReportDefinition(reportKey)

  if (!definition) {
    return (
      <div>
        <PageHeader title={t(`${KEY}.notFound.title`)} />
        <Link
          to={AppPaths.LSP_REPORTS}
          className="inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.back`)}
        </Link>
      </div>
    )
  }

  // Remount on report change so search text and filters start clean.
  return <ReportView key={definition.key} definition={definition} />
}

export default LspReportViewPage
