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
import { getReportRows } from '@project/Mocks/CompanyPic/companyPicReports'
import { AppPaths } from '@project/Routes/paths'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import { showWarningToast } from '@project/Utils/notificationPopup'

import {
  getReportDefinition,
  type ReportColumn,
  type ReportDefinition,
} from './reportConfig'
import { useReportFilters } from './useReportFilters'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'companyPic.reports'

type Translate = ReturnType<typeof useAppTranslation>['t']

type ReportRow = Record<string, string | number | null>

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
  const filters = useReportFilters(defaultSort, dateField !== null)

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )

  const allRows = getReportRows(key)
  const filteredRows = allRows.filter((row) => {
    if (!searchText) return true
    const q = searchText.toLowerCase()
    return Object.values(row).some(
      (value) => value != null && String(value).toLowerCase().includes(q)
    )
  })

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
        to={AppPaths.COMPANY_PIC_REPORTS}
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

      <DataTable
        columns={tableColumns}
        rows={filteredRows}
        getRowId={(row) => row.id}
        isLoading={false}
        sort={filters.sort}
        onSortChange={filters.setSort}
        emptyMessage={t(`${KEY}.emptyMessage`)}
        emptyAction={!filters.isDefaultView ? resetButton : undefined}
        minWidth={Math.max(720, columns.length * 150)}
        page={filters.page}
        pageSize={filters.pageSize}
        total={filteredRows.length}
        onPageChange={filters.setPage}
        onPageSizeChange={filters.setPageSize}
      />
    </div>
  )
}

const CompanyPicReportViewPage: React.FC = () => {
  const { reportKey } = useParams<{ reportKey: string }>()
  const { t } = useAppTranslation()
  const definition = getReportDefinition(reportKey)

  if (!definition) {
    return (
      <div>
        <PageHeader title={t(`${KEY}.notFound.title`)} />
        <Link
          to={AppPaths.COMPANY_PIC_REPORTS}
          className="inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.back`)}
        </Link>
      </div>
    )
  }

  return <ReportView key={definition.key} definition={definition} />
}

export default CompanyPicReportViewPage
