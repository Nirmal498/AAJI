import { useRef, useState } from 'react'

import {
  Check,
  ChevronDown,
  Eye,
  Mail,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import ConfirmationDialog from '@project/Components/Common/ConfirmationDialog'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  useApproveEnrollmentMutation,
  useGetLspEnrollmentsQuery,
  useGetSchedulesQuery,
  useRejectEnrollmentMutation,
  useResendEnrollmentInvitationMutation,
} from '@project/Store/Api/lsp.api'
import { useGetCompaniesQuery } from '@project/Store/Api/masterData.api'
import type { LspEnrollmentListItem } from '@project/Types/Features/lsp'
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
  LSP_ENROLLED_BY_ROLE_LABELS,
  LSP_ENROLLMENT_STATUS_LABELS,
  LSP_INVITATION_STATUS_LABELS,
  lspLabel,
  lspOptions,
} from '@project/Utils/lspLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import {
  canDecideEnrollment,
  canResendInvitation,
  maskNik,
} from './enrollmentRules'
import EnrollmentViewDialog from './EnrollmentViewDialog'
import RejectEnrollmentDialog from './RejectEnrollmentDialog'
import { type FilterKey, useEnrollmentFilters } from './useEnrollmentFilters'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'lsp.enrollments'
const LOOKUP_ARGS = { page: 1, pageSize: 100, sort: 'name:asc' }

interface FilterField {
  key: FilterKey
  label: string
  options: SelectOption[]
  searchable?: boolean
}

const EnrollmentsListPage: React.FC = () => {
  const { t } = useAppTranslation()
  const filters = useEnrollmentFilters()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const [showMore, setShowMore] = useState(filters.moreActiveCount > 0)

  const [viewTarget, setViewTarget] = useState<LspEnrollmentListItem | null>(
    null
  )
  const [approveTarget, setApproveTarget] =
    useState<LspEnrollmentListItem | null>(null)
  const [rejectTarget, setRejectTarget] =
    useState<LspEnrollmentListItem | null>(null)

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetLspEnrollmentsQuery(args)
  const [approve, { isLoading: isApproving }] = useApproveEnrollmentMutation()
  const [reject, { isLoading: isRejecting }] = useRejectEnrollmentMutation()
  const [resendInvitation] = useResendEnrollmentInvitationMutation()

  // Filter lookups: read-only reference data
  const { data: schedules } = useGetSchedulesQuery({
    ...LOOKUP_ARGS,
    sort: 'scheduleCode:asc',
  })
  const { data: companies } = useGetCompaniesQuery(LOOKUP_ARGS)

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const primaryFilters: FilterField[] = [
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
      key: 'enrollmentStatus',
      label: t(`${KEY}.filters.enrollmentStatus`),
      options: lspOptions(t, LSP_ENROLLMENT_STATUS_LABELS),
    },
    {
      key: 'invitationStatus',
      label: t(`${KEY}.filters.invitationStatus`),
      options: lspOptions(t, LSP_INVITATION_STATUS_LABELS),
    },
  ]

  const moreFilters: FilterField[] = [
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

  const handleApprove = async () => {
    if (!approveTarget) return
    try {
      await approve({ id: approveTarget.id }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.approved`, { no: approveTarget.enrollmentNo })
      )
      setApproveTarget(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.approve`))
    }
  }

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return
    try {
      await reject({ id: rejectTarget.id, reason }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.rejected`, { no: rejectTarget.enrollmentNo })
      )
      setRejectTarget(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.reject`))
    }
  }

  const handleResendInvitation = (row: LspEnrollmentListItem) => {
    resendInvitation(row.id)
      .unwrap()
      .then(() => {
        showSuccessToast(
          t(`${KEY}.toast.invitationResent`, { no: row.enrollmentNo })
        )
      })
      .catch((err: unknown) => {
        showErrorToast(
          getErrorMessage(t, err, `${KEY}.errors.resendInvitation`)
        )
      })
  }

  const columns: Column<LspEnrollmentListItem>[] = [
    {
      key: 'enrollmentNo',
      header: t(`${KEY}.columns.enrollmentNo`),
      sortable: true,
      className: 'font-mono text-xs whitespace-nowrap',
      cell: (row) => row.enrollmentNo,
    },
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
      key: 'nik',
      header: t(`${KEY}.columns.nik`),
      className: 'font-mono text-xs whitespace-nowrap',
      cell: (row) => maskNik(row.nik),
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
      key: 'scheduleCode',
      header: t(`${KEY}.columns.scheduleCode`),
      sortable: true,
      className: 'font-mono text-xs whitespace-nowrap',
      cell: (row) => row.scheduleCode,
    },
    {
      key: 'sessionName',
      header: t(`${KEY}.columns.sessionName`),
      sortable: true,
      cell: (row) => row.sessionName,
    },
    {
      key: 'sessionDate',
      header: t(`${KEY}.columns.sessionDate`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.sessionDate),
    },
    {
      key: 'enrolledBy',
      header: t(`${KEY}.columns.enrolledBy`),
      sortable: true,
      cell: (row) => (
        <div>
          <div>{row.enrolledBy.name}</div>
          <div className="text-xs text-gray-500">
            {lspLabel(t, LSP_ENROLLED_BY_ROLE_LABELS, row.enrolledBy.role)}
          </div>
        </div>
      ),
    },
    {
      key: 'enrollmentStatus',
      header: t(`${KEY}.columns.enrollmentStatus`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.enrollmentStatus} />,
    },
    {
      key: 'invitationStatus',
      header: t(`${KEY}.columns.invitationStatus`),
      sortable: true,
      cell: (row) => (
        <div>
          {row.invitationStatus ? (
            <StatusBadge status={row.invitationStatus} />
          ) : (
            '–'
          )}
          {row.invitationSentAt && (
            <div className="mt-0.5 text-xs whitespace-nowrap text-gray-500">
              {formatDisplayDateTime(row.invitationSentAt)}
            </div>
          )}
        </div>
      ),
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
            label={t(`${KEY}.rowActions.view`, { name: row.fullName })}
            icon={Eye}
            onClick={() => {
              setViewTarget(row)
            }}
          />
          <IconButton
            label={t(`${KEY}.rowActions.approve`, { name: row.fullName })}
            icon={Check}
            tone="success"
            disabled={!canDecideEnrollment(row.enrollmentStatus)}
            onClick={() => {
              setApproveTarget(row)
            }}
          />
          <IconButton
            label={t(`${KEY}.rowActions.resendInvitation`, {
              name: row.fullName,
            })}
            icon={Mail}
            disabled={!canResendInvitation(row.enrollmentStatus)}
            onClick={() => {
              handleResendInvitation(row)
            }}
          />
          <IconButton
            label={t(`${KEY}.rowActions.reject`, { name: row.fullName })}
            icon={XCircle}
            tone="danger"
            disabled={!canDecideEnrollment(row.enrollmentStatus)}
            onClick={() => {
              setRejectTarget(row)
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
            <Input
              label={t(`${KEY}.filters.dateFrom`)}
              type="date"
              fullWidth
              value={values.dateFrom}
              max={values.dateTo || undefined}
              onChange={(event) => {
                filters.setFilter('dateFrom', event.target.value)
              }}
            />
            <Input
              label={t(`${KEY}.filters.dateTo`)}
              type="date"
              fullWidth
              value={values.dateTo}
              min={values.dateFrom || undefined}
              onChange={(event) => {
                filters.setFilter('dateTo', event.target.value)
              }}
            />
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
          onRowClick={setViewTarget}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={1800}
          page={data?.page ?? filters.page}
          pageSize={data?.pageSize ?? filters.pageSize}
          total={data?.total ?? 0}
          onPageChange={filters.setPage}
          onPageSizeChange={filters.setPageSize}
        />
      )}

      <EnrollmentViewDialog
        enrollment={viewTarget}
        onClose={() => {
          setViewTarget(null)
        }}
      />

      <ConfirmationDialog
        isOpen={approveTarget !== null}
        onClose={() => {
          if (!isApproving) setApproveTarget(null)
        }}
        onConfirm={() => {
          void handleApprove()
        }}
        title={t(`${KEY}.approveDialog.title`)}
        message={t(`${KEY}.approveDialog.message`, {
          no: approveTarget?.enrollmentNo ?? '',
          name: approveTarget?.fullName ?? '',
          session: approveTarget
            ? `${approveTarget.scheduleCode}, ${approveTarget.sessionName}`
            : '',
        })}
        confirmLabel={t(`${KEY}.approveDialog.confirm`)}
        cancelLabel={t('admin.common.cancel')}
        confirmVariant="primary"
      />

      <RejectEnrollmentDialog
        target={rejectTarget}
        isSubmitting={isRejecting}
        onClose={() => {
          setRejectTarget(null)
        }}
        onConfirm={(reason) => {
          void handleReject(reason)
        }}
      />
    </div>
  )
}

export default EnrollmentsListPage
