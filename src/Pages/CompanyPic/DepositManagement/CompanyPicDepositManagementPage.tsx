import { useRef, useState } from 'react'

import {
  AlertTriangle,
  Eye,
  Plus,
  RotateCcw,
  Search,
  SquarePen,
} from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  useGetDepositsQuery,
  useGetDepositSummaryQuery,
} from '@project/Store/Api/companyPic.api'
import type {
  DepositListItem,
  DepositStatus,
  DepositSummary,
} from '@project/Types/Features/companyPic'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import { formatCurrency } from '@project/Utils/stringUtils'

import TopUpDetailDialog from './TopUpDetailDialog'
import TopUpFormDialog, { type TopUpDialogMode } from './TopUpFormDialog'
import { DEPOSIT_STATUSES, useDepositFilters } from './useDepositFilters'

const KEY = 'companyPic.depositManagement'
const SEARCH_DEBOUNCE_MS = 300

const money = (value: number) => formatCurrency(value, 'IDR')

// ─── Summary strip ────────────────────────────────────────────────────────────

const Card: React.FC<{
  label: string
  children: React.ReactNode
  className?: string
}> = ({ label, children, className = '' }) => (
  <div
    className={`rounded-lg border border-gray-200 bg-white p-4 shadow-sm ${className}`}
  >
    <p className="text-sm font-medium text-gray-600">{label}</p>
    {children}
  </div>
)

const SummaryStrip: React.FC<{
  summary: DepositSummary
  onTopUp: (amount: number) => void
}> = ({ summary, onTopUp }) => {
  const { t } = useAppTranslation()
  const coverage =
    summary.feesDue === 0
      ? 100
      : Math.min(
          100,
          Math.round((Math.max(summary.balance, 0) / summary.feesDue) * 100)
        )
  const hasShortfall = summary.shortfall > 0
  const pendingCovers =
    hasShortfall && summary.pendingAmount >= summary.shortfall

  return (
    <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card label={t(`${KEY}.summary.balance`)}>
        <p className="mt-2 text-2xl font-semibold text-gray-900">
          {money(summary.balance)}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {t(`${KEY}.summary.balanceHint`)}
        </p>
      </Card>

      <Card label={t(`${KEY}.summary.feesDue`)}>
        <p className="mt-2 text-2xl font-semibold text-gray-900">
          {money(summary.feesDue)}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {t(`${KEY}.summary.feesDueBreakdown`, {
            count: summary.candidatesDue,
            fee: money(summary.feePerCandidate),
          })}
        </p>
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={coverage}
          aria-label={t(`${KEY}.summary.coverage`, { percent: coverage })}
        >
          <div
            className={`h-full rounded-full ${coverage >= 100 ? 'bg-success-500' : 'bg-warning-500'}`}
            style={{ width: `${String(coverage)}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {t(`${KEY}.summary.coverage`, { percent: coverage })}
        </p>
      </Card>

      <Card label={t(`${KEY}.summary.pending`)}>
        <p className="mt-2 text-2xl font-semibold text-gray-900">
          {money(summary.pendingAmount)}
        </p>
        <p className="mt-1 text-xs text-gray-500">
          {summary.pendingCount > 0
            ? t(`${KEY}.summary.pendingHint`, { count: summary.pendingCount })
            : t(`${KEY}.summary.pendingNone`)}
        </p>
      </Card>

      <Card
        label={t(`${KEY}.summary.shortfall`)}
        className={hasShortfall ? 'border-danger-200 bg-danger-50/40' : ''}
      >
        <p
          className={`mt-2 text-2xl font-semibold ${hasShortfall ? 'text-danger-600' : 'text-success-700'}`}
        >
          {money(summary.shortfall)}
        </p>
        <p className="mt-1 text-xs text-gray-600">
          {!hasShortfall
            ? t(`${KEY}.summary.covered`)
            : pendingCovers
              ? t(`${KEY}.summary.pendingCovers`)
              : t(`${KEY}.summary.shortfallHint`)}
        </p>
        {hasShortfall && !pendingCovers && (
          <Button
            className="mt-3"
            size="sm"
            variant="danger"
            onClick={() => {
              onTopUp(summary.shortfall)
            }}
          >
            {t(`${KEY}.summary.topUpShortfall`)}
          </Button>
        )}
      </Card>
    </div>
  )
}

const SummarySkeleton: React.FC = () => (
  <div
    className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    aria-busy="true"
  >
    {[0, 1, 2, 3].map((item) => (
      <div key={item} className="h-32 animate-pulse rounded-lg bg-gray-200" />
    ))}
  </div>
)

// ─── Page ─────────────────────────────────────────────────────────────────────

/**
 * Deposit Top-Up (SOW Module 4). The page is built around the PIC's questions:
 * is anything waiting for me (returned top-ups), do I need to pay (shortfall,
 * including what is already pending), and what happened to my transfers
 * (history). Submitting is an occasional action, so it opens in a dialog.
 */
const CompanyPicDepositManagementPage: React.FC = () => {
  const { t } = useAppTranslation()
  const filters = useDepositFilters()

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const [formMode, setFormMode] = useState<TopUpDialogMode | null>(null)
  const [viewId, setViewId] = useState<string | null>(null)

  const {
    data: summary,
    isError: isSummaryError,
    refetch: refetchSummary,
  } = useGetDepositSummaryQuery()
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetDepositsQuery(filters.args)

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

  const openCorrection = (id: string) => {
    setViewId(null)
    setFormMode({ kind: 'resubmit', id })
  }

  const columns: Column<DepositListItem>[] = [
    {
      key: 'submittedAt',
      header: t(`${KEY}.table.submittedAt`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDateTime(row.submittedAt),
    },
    {
      key: 'transferDate',
      header: t(`${KEY}.table.transferDate`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.transferDate),
    },
    {
      key: 'bankReference',
      header: t(`${KEY}.table.bankReference`),
      sortable: true,
      cell: (row) => (
        <span className="font-mono text-xs">{row.bankReference}</span>
      ),
    },
    {
      key: 'amount',
      header: t(`${KEY}.table.amount`),
      sortable: true,
      className: 'whitespace-nowrap font-medium text-gray-900',
      cell: (row) => money(row.amount),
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
      cell: (row) =>
        row.remark ? (
          <span
            className="block max-w-xs truncate text-sm text-warning-800"
            title={row.remark}
          >
            {row.remark}
          </span>
        ) : (
          '–'
        ),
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
            label={t(`${KEY}.rowActions.view`, {
              reference: row.bankReference,
            })}
            icon={Eye}
            onClick={() => {
              setViewId(row.id)
            }}
          />
          <IconButton
            label={
              row.status === 'RETURNED'
                ? t(`${KEY}.rowActions.correct`, {
                    reference: row.bankReference,
                  })
                : t(`${KEY}.rowActions.correctUnavailable`)
            }
            icon={SquarePen}
            tone="warning"
            disabled={row.status !== 'RETURNED'}
            onClick={() => {
              openCorrection(row.id)
            }}
          />
        </div>
      ),
    },
  ]

  const tabs: { value: DepositStatus | ''; count: number | undefined }[] = [
    {
      value: '',
      count: summary
        ? DEPOSIT_STATUSES.reduce(
            (sum, value) => sum + summary.statusCounts[value],
            0
          )
        : undefined,
    },
    ...DEPOSIT_STATUSES.map((value) => ({
      value,
      count: summary?.statusCounts[value],
    })),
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
            onClick={() => {
              setFormMode({ kind: 'new' })
            }}
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.form.title`)}
          </Button>
        }
      />

      {/* Work that needs the PIC: returned top-ups */}
      {summary && summary.returnedCount > 0 && (
        <div
          role="status"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning-200 bg-warning-50 p-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-warning-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-warning-900">
                {t(`${KEY}.returnedBanner.title`, {
                  count: summary.returnedCount,
                })}
              </p>
              <p className="text-sm text-warning-800">
                {t(`${KEY}.returnedBanner.text`)}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="warning"
            onClick={() => {
              clearTimeout(searchTimer.current)
              setSearchText('')
              filters.showOnly('RETURNED')
            }}
          >
            {t(`${KEY}.returnedBanner.action`)}
          </Button>
        </div>
      )}

      {isSummaryError ? (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{t(`${KEY}.errors.loadSummary`)}</p>
          <Button
            className="mt-3"
            size="sm"
            variant="danger"
            onClick={() => {
              void refetchSummary()
            }}
          >
            {t('companyPic.common.retry')}
          </Button>
        </div>
      ) : summary ? (
        <SummaryStrip
          summary={summary}
          onTopUp={(amount) => {
            setFormMode({ kind: 'new', amount })
          }}
        />
      ) : (
        <SummarySkeleton />
      )}

      {/* History */}
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div
            className="flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1"
            role="group"
            aria-label={t(`${KEY}.filters.status`)}
          >
            {tabs.map((tab) => {
              const active = filters.status === tab.value
              return (
                <button
                  key={tab.value || 'ALL'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    filters.setStatus(tab.value)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus:ring-2 focus:ring-primary-300 focus:outline-none ${
                    active
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.value
                    ? t(`admin.status.${tab.value}`)
                    : t('admin.common.all')}
                  {tab.count !== undefined && (
                    <span
                      className={`rounded-full px-1.5 text-xs ${
                        tab.value === 'RETURNED' && tab.count > 0
                          ? 'bg-warning-100 text-warning-800'
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <div className="relative w-full sm:w-72">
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
        </div>
        {!filters.isDefaultView && <div className="mt-3">{resetButton}</div>}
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
          onRowClick={(row) => {
            setViewId(row.id)
          }}
          emptyMessage={
            filters.isDefaultView ? t(`${KEY}.noData`) : t(`${KEY}.noMatches`)
          }
          emptyAction={
            filters.isDefaultView ? (
              <Button
                size="sm"
                onClick={() => {
                  setFormMode({ kind: 'new' })
                }}
              >
                {t(`${KEY}.form.title`)}
              </Button>
            ) : (
              resetButton
            )
          }
          minWidth={1000}
          page={data?.page ?? filters.page}
          pageSize={data?.pageSize ?? filters.pageSize}
          total={data?.total ?? 0}
          onPageChange={filters.setPage}
          onPageSizeChange={filters.setPageSize}
        />
      )}

      {formMode && (
        <TopUpFormDialog
          mode={formMode}
          summary={summary}
          onClose={() => {
            setFormMode(null)
          }}
        />
      )}

      {viewId && (
        <TopUpDetailDialog
          id={viewId}
          onClose={() => {
            setViewId(null)
          }}
          onCorrect={openCorrection}
        />
      )}
    </div>
  )
}

export default CompanyPicDepositManagementPage
