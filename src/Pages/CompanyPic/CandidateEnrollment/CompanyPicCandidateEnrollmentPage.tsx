import { useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import {
  ArrowLeftRight,
  Eye,
  Laptop,
  MapPin,
  RotateCcw,
  Search,
  UserPlus,
  XCircle,
} from 'lucide-react'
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
  companyPicCandidateEnrollmentDetailPath,
  companyPicCandidateEnrollmentTransferPath,
} from '@project/Routes/paths'
import {
  useGetEnrollmentsQuery,
  useGetEnrollmentSummaryQuery,
} from '@project/Store/Api/companyPic.api'
import type { Scheme } from '@project/Types/Features/admin'
import type {
  EnrollmentListItem,
  EnrollmentStatus,
  EnrollmentSummary,
} from '@project/Types/Features/companyPic'
import {
  FORM_TRACK_LABELS,
  labelOf,
  SCHEME_LABELS,
  toOptions,
} from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'

import CancelDialog from './CancelDialog'
import {
  ENROLLMENT_STATUSES,
  useEnrollmentFilters,
} from './useEnrollmentFilters'

const KEY = 'companyPic.candidateEnrollment'
const SEARCH_DEBOUNCE_MS = 300

const SummaryCard: React.FC<{
  label: string
  value: number
  hint: string
  highlight?: boolean
  onClick?: () => void
}> = ({ label, value, hint, highlight = false, onClick }) => {
  const content = (
    <>
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p
        className={`mt-2 text-3xl font-semibold ${highlight ? 'text-primary-700' : 'text-gray-900'}`}
      >
        {value.toLocaleString()}
      </p>
      <p className="mt-1 text-xs text-gray-500">{hint}</p>
    </>
  )
  const className = `block w-full rounded-lg border bg-white p-4 text-left shadow-sm ${
    highlight ? 'border-primary-200' : 'border-gray-200'
  }`
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={`${className} transition-colors hover:border-primary-300 focus:ring-2 focus:ring-primary-300 focus:outline-none`}
    >
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  )
}

const SummaryStrip: React.FC<{
  summary: EnrollmentSummary
  onShowStatus: (status: EnrollmentStatus) => void
}> = ({ summary, onShowStatus }) => {
  const { t } = useAppTranslation()
  return (
    <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard
        label={t(`${KEY}.summary.ready`)}
        value={summary.readyToEnrol}
        hint={t(`${KEY}.summary.readyHint`, {
          jk3: summary.readyByScheme.JK3,
          jk4: summary.readyByScheme.JK4,
        })}
        highlight={summary.readyToEnrol > 0}
      />
      <SummaryCard
        label={t(`${KEY}.summary.awaiting`)}
        value={summary.statusCounts.PENDING_APPROVAL}
        hint={t(`${KEY}.summary.awaitingHint`)}
        onClick={() => {
          onShowStatus('PENDING_APPROVAL')
        }}
      />
      <SummaryCard
        label={t(`${KEY}.summary.confirmed`)}
        value={summary.statusCounts.ENROLLED}
        hint={t(`${KEY}.summary.confirmedHint`)}
        onClick={() => {
          onShowStatus('ENROLLED')
        }}
      />
      <SummaryCard
        label={t(`${KEY}.summary.waitlisted`)}
        value={summary.statusCounts.WAITLISTED}
        hint={t(`${KEY}.summary.waitlistedHint`)}
        onClick={() => {
          onShowStatus('WAITLISTED')
        }}
      />
    </div>
  )
}

/**
 * Candidate Enrollment (SOW Module 8). The PIC's work is "get my eligible
 * agents into an assessment" and then "follow them until the seat is
 * confirmed", so the page shows who is ready, the enrollments by status, and
 * starts enrolment in a guided dialog.
 */
const CompanyPicCandidateEnrollmentPage: React.FC = () => {
  const { t } = useAppTranslation()
  const filters = useEnrollmentFilters()

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const navigate = useNavigate()
  const openEnrol = (scheme?: Scheme) => {
    void navigate(
      scheme
        ? `${AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT_NEW}?scheme=${scheme}`
        : AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT_NEW
    )
  }
  const openDetail = (id: string) => {
    void navigate(companyPicCandidateEnrollmentDetailPath(id))
  }
  const [cancelTarget, setCancelTarget] = useState<EnrollmentListItem | null>(
    null
  )

  const {
    data: summary,
    isError: isSummaryError,
    refetch: refetchSummary,
  } = useGetEnrollmentSummaryQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })
  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetEnrollmentsQuery(filters.args, { refetchOnMountOrArgChange: true })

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

  const ready = summary?.readyToEnrol ?? 0

  const columns: Column<EnrollmentListItem>[] = [
    {
      key: 'fullName',
      header: t(`${KEY}.table.agent`),
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium text-gray-900">{row.fullName}</p>
          <p className="text-xs text-gray-500">
            {row.agentCode} · {row.enrollmentNo}
          </p>
        </div>
      ),
    },
    {
      key: 'scheme',
      header: t(`${KEY}.table.formTrack`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) =>
        `${row.scheme} · ${labelOf(t, FORM_TRACK_LABELS, row.formTrack)}`,
    },
    {
      key: 'scheduleCode',
      header: t(`${KEY}.table.schedule`),
      sortable: true,
      cell: (row) => (
        <div>
          <p className="text-sm text-gray-900">{row.scheduleName}</p>
          <p className="font-mono text-xs text-gray-500">{row.scheduleCode}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
            {row.mode === null ? null : row.mode === 'ONLINE' ? (
              <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {row.mode === null
              ? '–'
              : (row.venueName ?? t(`${KEY}.mode.ONLINE`))}
          </p>
        </div>
      ),
    },
    {
      key: 'sessionDate',
      header: t(`${KEY}.table.session`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) =>
        row.sessionDate ? (
          <div>
            <p className="text-gray-900">
              {formatDisplayDate(row.sessionDate)}
            </p>
            <p className="text-xs text-gray-500">
              {row.startTime}–{row.endTime}
            </p>
          </div>
        ) : row.waitlistPosition !== null ? (
          <span className="text-sm text-gray-700">
            {t(`${KEY}.waitlistPosition`, { position: row.waitlistPosition })}
          </span>
        ) : (
          '–'
        ),
    },
    {
      key: 'assessors',
      header: t(`${KEY}.table.assessor`),
      cell: (row) =>
        row.sessionId === null
          ? '–'
          : row.assessorNames.length > 0
            ? row.assessorNames.join(', ')
            : t(`${KEY}.assessorsPending`),
    },
    {
      key: 'status',
      header: t(`${KEY}.table.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'enrolledAt',
      header: t(`${KEY}.table.enrolledAt`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDateTime(row.enrolledAt),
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
              openDetail(row.id)
            }}
          />
          <IconButton
            label={
              row.changeable
                ? t(`${KEY}.rowActions.transfer`, { name: row.fullName })
                : t(`${KEY}.rowActions.locked`)
            }
            icon={ArrowLeftRight}
            disabled={!row.changeable}
            onClick={() => {
              void navigate(companyPicCandidateEnrollmentTransferPath(row.id))
            }}
          />
          <IconButton
            label={
              row.changeable
                ? t(`${KEY}.rowActions.cancel`, { name: row.fullName })
                : t(`${KEY}.rowActions.locked`)
            }
            icon={XCircle}
            tone="danger"
            disabled={!row.changeable}
            onClick={() => {
              setCancelTarget(row)
            }}
          />
        </div>
      ),
    },
  ]

  const total = summary
    ? ENROLLMENT_STATUSES.reduce(
        (sum, value) => sum + summary.statusCounts[value],
        0
      )
    : undefined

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
            disabled={summary !== undefined && ready === 0}
            title={ready === 0 ? t(`${KEY}.noneReady`) : undefined}
            onClick={() => {
              openEnrol()
            }}
          >
            <UserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.enrol`)}
          </Button>
        }
      />

      {summary && ready > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary-200 bg-primary-50 p-4">
          <div>
            <p className="text-sm font-semibold text-primary-900">
              {t(`${KEY}.readyBanner.title`, { count: ready })}
            </p>
            <p className="text-sm text-primary-800">
              {t(`${KEY}.readyBanner.text`)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(['JK3', 'JK4'] as const)
              .filter((value) => summary.readyByScheme[value] > 0)
              .map((value) => (
                <Button
                  key={value}
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    openEnrol(value)
                  }}
                >
                  {t(`${KEY}.readyBanner.action`, {
                    scheme: value,
                    count: summary.readyByScheme[value],
                  })}
                </Button>
              ))}
          </div>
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
          onShowStatus={(status) => {
            clearTimeout(searchTimer.current)
            setSearchText('')
            filters.showOnly(status)
          }}
        />
      ) : (
        <div
          className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          aria-busy="true"
        >
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-lg bg-gray-200"
            />
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div
          className="mb-3 flex flex-wrap gap-1 rounded-lg bg-gray-100 p-1"
          role="group"
          aria-label={t(`${KEY}.filters.status`)}
        >
          {([''] as (EnrollmentStatus | '')[])
            .concat(
              ENROLLMENT_STATUSES.filter(
                (value) =>
                  !['TRANSFERRED', 'ATTENDED', 'NO_SHOW'].includes(value) ||
                  (summary?.statusCounts[value] ?? 0) > 0 ||
                  filters.status === value
              )
            )
            .map((value) => {
              const active = filters.status === value
              const count = value ? summary?.statusCounts[value] : total
              return (
                <button
                  key={value || 'ALL'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    filters.setStatus(value)
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus:ring-2 focus:ring-primary-300 focus:outline-none ${
                    active
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {value ? t(`admin.status.${value}`) : t('admin.common.all')}
                  {count !== undefined && (
                    <span className="rounded-full bg-gray-200 px-1.5 text-xs text-gray-700">
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
        </div>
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
          <Select
            label={t(`${KEY}.filters.scheme`)}
            fullWidth
            options={[
              { value: '', label: t('admin.common.all') },
              ...toOptions(t, SCHEME_LABELS),
            ]}
            value={filters.scheme}
            onChange={(event) => {
              filters.setScheme(event.target.value as Scheme | '')
            }}
          />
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
            openDetail(row.id)
          }}
          emptyMessage={
            filters.isDefaultView ? t(`${KEY}.noData`) : t(`${KEY}.noMatches`)
          }
          emptyAction={
            filters.isDefaultView ? (
              ready > 0 ? (
                <Button
                  size="sm"
                  onClick={() => {
                    openEnrol()
                  }}
                >
                  {t(`${KEY}.enrol`)}
                </Button>
              ) : undefined
            ) : (
              resetButton
            )
          }
          minWidth={1200}
          page={data?.page ?? filters.page}
          pageSize={data?.pageSize ?? filters.pageSize}
          total={data?.total ?? 0}
          onPageChange={filters.setPage}
          onPageSizeChange={filters.setPageSize}
        />
      )}

      {cancelTarget && (
        <CancelDialog
          enrollment={cancelTarget}
          onClose={() => {
            setCancelTarget(null)
          }}
        />
      )}
    </div>
  )
}

export default CompanyPicCandidateEnrollmentPage
