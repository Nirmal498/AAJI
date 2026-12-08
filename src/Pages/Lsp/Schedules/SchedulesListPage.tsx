import { useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import {
  CalendarClock,
  ChevronDown,
  Eye,
  Lock,
  LockOpen,
  Pencil,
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
  lspScheduleDetailPath,
  lspScheduleEditPath,
} from '@project/Routes/paths'
import {
  useCancelScheduleMutation,
  useGetSchedulesQuery,
  useRescheduleSessionMutation,
  useSetScheduleOpenStateMutation,
} from '@project/Store/Api/lsp.api'
import type {
  LspScheduleListItem,
  RescheduleLspSessionArgs,
} from '@project/Types/Features/lsp'
import {
  FORM_TRACK_LABELS,
  labelOf,
  SCHEME_LABELS,
  type SelectOption,
  toOptions,
} from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import {
  LSP_SCHEDULE_MODE_LABELS,
  LSP_SCHEDULE_STATUS_LABELS,
  lspLabel,
  lspOptions,
} from '@project/Utils/lspLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import CancelScheduleDialog, {
  type CancelScheduleTarget,
} from './CancelScheduleDialog'
import RescheduleDialog from './RescheduleDialog'
import ScheduleHeaderActions from './ScheduleHeaderActions'
import {
  canCancel,
  canClose,
  canEdit,
  canReopen,
  canReschedule,
} from './scheduleRules'
import { type FilterKey, useScheduleFilters } from './useScheduleFilters'
import { useScheduleLookups } from './useScheduleLookups'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'lsp.schedules'

interface FilterField {
  key: FilterKey
  label: string
  options: SelectOption[]
  searchable?: boolean
}

const SchedulesListPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()
  const filters = useScheduleFilters()
  const lookups = useScheduleLookups()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const [showMore, setShowMore] = useState(filters.moreActiveCount > 0)

  const [rescheduleId, setRescheduleId] = useState<string | null>(null)
  const [cancelTarget, setCancelTarget] = useState<CancelScheduleTarget | null>(
    null
  )
  const [openStateTarget, setOpenStateTarget] =
    useState<LspScheduleListItem | null>(null)

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetSchedulesQuery(args)
  const [reschedule, { isLoading: isRescheduling }] =
    useRescheduleSessionMutation()
  const [cancelSchedule, { isLoading: isCancelling }] =
    useCancelScheduleMutation()
  const [setOpenState, { isLoading: isChangingState }] =
    useSetScheduleOpenStateMutation()

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const primaryFilters: FilterField[] = [
    {
      key: 'status',
      label: t(`${KEY}.filters.status`),
      options: lspOptions(t, LSP_SCHEDULE_STATUS_LABELS),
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
    {
      key: 'mode',
      label: t(`${KEY}.filters.mode`),
      options: lspOptions(t, LSP_SCHEDULE_MODE_LABELS),
    },
  ]

  const moreFilters: FilterField[] = [
    {
      key: 'centerId',
      label: t(`${KEY}.filters.center`),
      options: lookups.centers.map((center) => ({
        value: center.id,
        label: center.name,
      })),
      searchable: true,
    },
    {
      key: 'assessorId',
      label: t(`${KEY}.filters.assessor`),
      options: lookups.assessors.map((assessor) => ({
        value: assessor.id,
        label: assessor.name,
      })),
      searchable: true,
    },
    {
      key: 'hasSeats',
      label: t(`${KEY}.filters.hasSeats`),
      options: [
        { value: 'yes', label: t('lsp.schedules.yes') },
        { value: 'no', label: t('lsp.schedules.no') },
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

  const openDetail = (row: LspScheduleListItem) => {
    void navigate(lspScheduleDetailPath(row.id))
  }

  const handleReschedule = async (
    payload: Omit<RescheduleLspSessionArgs, 'scheduleId'>
  ) => {
    if (!rescheduleId) return
    try {
      await reschedule({ ...payload, scheduleId: rescheduleId }).unwrap()
      showSuccessToast(t(`${KEY}.toast.rescheduled`))
      setRescheduleId(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.reschedule`))
    }
  }

  const handleCancel = async (reason: string, notify: boolean) => {
    if (!cancelTarget) return
    try {
      await cancelSchedule({ id: cancelTarget.id, reason, notify }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.cancelled`, { code: cancelTarget.scheduleCode })
      )
      setCancelTarget(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.cancel`))
    }
  }

  const handleOpenState = async () => {
    if (!openStateTarget) return
    const open = canReopen(openStateTarget.status)
    try {
      await setOpenState({ id: openStateTarget.id, open }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.${open ? 'reopened' : 'closed'}`, {
          code: openStateTarget.scheduleCode,
        })
      )
      setOpenStateTarget(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.openState`))
    }
  }

  const columns: Column<LspScheduleListItem>[] = [
    {
      key: 'scheduleCode',
      header: t(`${KEY}.columns.scheduleCode`),
      sortable: true,
      className: 'font-mono text-xs whitespace-nowrap',
      cell: (row) => row.scheduleCode,
    },
    {
      key: 'name',
      header: t(`${KEY}.columns.name`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => row.name,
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
      key: 'sessionCount',
      header: t(`${KEY}.columns.sessions`),
      sortable: true,
      cell: (row) => row.sessionCount,
    },
    {
      key: 'startDate',
      header: t(`${KEY}.columns.startDate`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.startDate),
    },
    {
      key: 'endDate',
      header: t(`${KEY}.columns.endDate`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.endDate),
    },
    {
      key: 'mode',
      header: t(`${KEY}.columns.mode`),
      sortable: true,
      cell: (row) => lspLabel(t, LSP_SCHEDULE_MODE_LABELS, row.mode),
    },
    {
      key: 'venueSummary',
      header: t(`${KEY}.columns.venue`),
      sortable: true,
      cell: (row) => row.venueSummary || t(`${KEY}.onlineOnly`),
    },
    {
      key: 'totalCapacity',
      header: t(`${KEY}.columns.capacity`),
      sortable: true,
      cell: (row) => row.totalCapacity,
    },
    {
      key: 'enrolledCount',
      header: t(`${KEY}.columns.enrolled`),
      sortable: true,
      cell: (row) => row.enrolledCount,
    },
    {
      key: 'availableSeats',
      header: t(`${KEY}.columns.availableSeats`),
      sortable: true,
      cell: (row) =>
        row.availableSeats === 0 ? (
          <span className="font-semibold text-danger-700">
            {t(`${KEY}.full`)}
          </span>
        ) : (
          row.availableSeats
        ),
    },
    {
      key: 'assessorCount',
      header: t(`${KEY}.columns.assessors`),
      sortable: true,
      cell: (row) =>
        row.assessorCount === 0 ? (
          <span className="text-warning-700">{t(`${KEY}.noAssessor`)}</span>
        ) : (
          row.assessorCount
        ),
    },
    {
      key: 'status',
      header: t(`${KEY}.columns.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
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
            label={t(`${KEY}.rowActions.view`, { name: row.name })}
            icon={Eye}
            onClick={() => {
              openDetail(row)
            }}
          />
          <IconButton
            label={t(`${KEY}.rowActions.edit`, { name: row.name })}
            icon={Pencil}
            disabled={!canEdit(row.status)}
            onClick={() => {
              void navigate(lspScheduleEditPath(row.id))
            }}
          />
          <IconButton
            label={t(`${KEY}.rowActions.reschedule`, { name: row.name })}
            icon={CalendarClock}
            disabled={!canReschedule(row.status)}
            onClick={() => {
              setRescheduleId(row.id)
            }}
          />
          <IconButton
            label={t(`${KEY}.rowActions.cancel`, { name: row.name })}
            icon={XCircle}
            tone="danger"
            disabled={!canCancel(row.status)}
            onClick={() => {
              setCancelTarget({
                id: row.id,
                scheduleCode: row.scheduleCode,
                name: row.name,
                enrolledCount: row.enrolledCount,
              })
            }}
          />
          {canReopen(row.status) ? (
            <IconButton
              label={t(`${KEY}.rowActions.reopen`, { name: row.name })}
              icon={LockOpen}
              tone="success"
              onClick={() => {
                setOpenStateTarget(row)
              }}
            />
          ) : (
            <IconButton
              label={t(`${KEY}.rowActions.close`, { name: row.name })}
              icon={Lock}
              tone="warning"
              disabled={!canClose(row.status)}
              onClick={() => {
                setOpenStateTarget(row)
              }}
            />
          )}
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

  const reopening = openStateTarget ? canReopen(openStateTarget.status) : false

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
        actions={<ScheduleHeaderActions view="list" />}
      />

      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-5">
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
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 md:grid-cols-2 xl:grid-cols-5">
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
          onRowClick={openDetail}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={1700}
          page={data?.page ?? filters.page}
          pageSize={data?.pageSize ?? filters.pageSize}
          total={data?.total ?? 0}
          onPageChange={filters.setPage}
          onPageSizeChange={filters.setPageSize}
        />
      )}

      <RescheduleDialog
        scheduleId={rescheduleId}
        isSubmitting={isRescheduling}
        onClose={() => {
          setRescheduleId(null)
        }}
        onConfirm={(payload) => {
          void handleReschedule(payload)
        }}
      />

      <CancelScheduleDialog
        target={cancelTarget}
        isSubmitting={isCancelling}
        onClose={() => {
          setCancelTarget(null)
        }}
        onConfirm={(reason, notify) => {
          void handleCancel(reason, notify)
        }}
      />

      <ConfirmationDialog
        isOpen={openStateTarget !== null}
        onClose={() => {
          if (!isChangingState) setOpenStateTarget(null)
        }}
        onConfirm={() => {
          void handleOpenState()
        }}
        title={t(
          `${KEY}.openStateDialog.${reopening ? 'reopenTitle' : 'closeTitle'}`
        )}
        message={t(
          `${KEY}.openStateDialog.${reopening ? 'reopenMessage' : 'closeMessage'}`,
          { code: openStateTarget?.scheduleCode ?? '' }
        )}
        confirmLabel={t(
          `${KEY}.openStateDialog.${reopening ? 'reopenConfirm' : 'closeConfirm'}`
        )}
        cancelLabel={t('admin.common.cancel')}
        confirmVariant="primary"
      />
    </div>
  )
}

export default SchedulesListPage
