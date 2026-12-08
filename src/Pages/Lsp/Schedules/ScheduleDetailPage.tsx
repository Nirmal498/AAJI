import { useState } from 'react'

import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Lock,
  LockOpen,
  Pencil,
  XCircle,
} from 'lucide-react'
import type React from 'react'

import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import ConfirmationDialog from '@project/Components/Common/ConfirmationDialog'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, lspScheduleEditPath } from '@project/Routes/paths'
import {
  useCancelScheduleMutation,
  useGetScheduleHistoryQuery,
  useGetScheduleQuery,
  useRescheduleSessionMutation,
  useSetScheduleOpenStateMutation,
} from '@project/Store/Api/lsp.api'
import type {
  LspSchedule,
  LspScheduleSession,
  RescheduleLspSessionArgs,
} from '@project/Types/Features/lsp'
import { FORM_TRACK_LABELS, labelOf } from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import { sanitizeHtml } from '@project/Utils/htmlUtils'
import {
  LSP_ASSESSMENT_TYPE_LABELS,
  LSP_SESSION_MODE_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import CancelScheduleDialog from './CancelScheduleDialog'
import RescheduleDialog from './RescheduleDialog'
import ScheduleHistoryTable from './ScheduleHistoryTable'
import {
  availableSeats,
  canCancel,
  canClose,
  canEdit,
  canReopen,
  canReschedule,
  findConflictOfInterest,
  isFull,
} from './scheduleRules'
import { useScheduleLookups } from './useScheduleLookups'
import ZoomMeetingInfo from './ZoomMeetingInfo'

const KEY = 'lsp.schedules'

type TabKey = 'overview' | 'sessions' | 'assessors' | 'history'
const TABS: TabKey[] = ['overview', 'sessions', 'assessors', 'history']

const sumOf = (
  sessions: LspScheduleSession[],
  pick: (session: LspScheduleSession) => number
): number => sessions.reduce((total, session) => total + pick(session), 0)

const SeatGauge: React.FC<{ enrolled: number; capacity: number }> = ({
  enrolled,
  capacity,
}) => {
  const { t } = useAppTranslation()
  const percent =
    capacity > 0 ? Math.min(100, Math.round((enrolled / capacity) * 100)) : 0
  return (
    <div>
      <div className="mb-1 flex flex-wrap justify-between gap-2 text-sm text-gray-700">
        <span>
          {t(`${KEY}.detail.seats`, {
            enrolled,
            capacity,
            available: availableSeats(capacity, enrolled),
          })}
        </span>
        {isFull(capacity, enrolled) && (
          <span className="font-semibold text-danger-700">
            {t(`${KEY}.full`)}
          </span>
        )}
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={capacity}
        aria-valuenow={enrolled}
        aria-label={t(`${KEY}.detail.seatGauge`)}
        className="h-2.5 overflow-hidden rounded-full bg-gray-200"
      >
        <div
          className={`h-full ${percent >= 100 ? 'bg-danger-500' : 'bg-primary-500'}`}
          style={{ width: `${String(percent)}%` }}
        />
      </div>
    </div>
  )
}

interface TabContentProps {
  schedule: LspSchedule
  lookups: ReturnType<typeof useScheduleLookups>
  onReschedule: (sessionId: string) => void
}

const OverviewTab: React.FC<TabContentProps> = ({ schedule }) => {
  const { t } = useAppTranslation()
  const capacity = sumOf(schedule.sessions, (s) => s.capacity)
  const enrolled = sumOf(schedule.sessions, (s) => s.enrolledCount)
  const dates = schedule.sessions.map((s) => s.date).sort()

  return (
    <div className="space-y-4">
      <SectionCard title={t(`${KEY}.detail.seatsTitle`)}>
        <SeatGauge enrolled={enrolled} capacity={capacity} />
      </SectionCard>
      <SectionCard title={t(`${KEY}.detail.overview`)}>
        <FieldList
          columns={3}
          items={[
            {
              label: t(`${KEY}.columns.scheduleCode`),
              value: schedule.scheduleCode,
            },
            { label: t(`${KEY}.columns.name`), value: schedule.name },
            {
              label: t(`${KEY}.columns.status`),
              value: <StatusBadge status={schedule.status} />,
            },
            { label: t(`${KEY}.columns.scheme`), value: schedule.scheme },
            {
              label: t(`${KEY}.columns.formTrack`),
              value: labelOf(t, FORM_TRACK_LABELS, schedule.formTrack),
            },
            {
              label: t(`${KEY}.fields.assessmentTypes`),
              value: schedule.assessmentTypes
                .map((type) => lspLabel(t, LSP_ASSESSMENT_TYPE_LABELS, type))
                .join(', '),
            },
            {
              label: t(`${KEY}.columns.startDate`),
              value: formatDisplayDate(dates[0]),
            },
            {
              label: t(`${KEY}.columns.endDate`),
              value: formatDisplayDate(dates[dates.length - 1]),
            },
            {
              label: t(`${KEY}.columns.sessions`),
              value: schedule.sessions.length,
            },
            {
              label: t(`${KEY}.detail.createdAt`),
              value: formatDisplayDateTime(schedule.createdAt),
            },
            {
              label: t(`${KEY}.detail.updatedAt`),
              value: formatDisplayDateTime(schedule.updatedAt),
            },
          ]}
        />
      </SectionCard>
      <SectionCard title={t(`${KEY}.fields.instructions`)}>
        {schedule.instructions ? (
          <div
            className="prose prose-sm max-w-none text-sm text-gray-800"
            // Sanitised before it is rendered
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(schedule.instructions),
            }}
          />
        ) : (
          <p className="text-sm text-gray-600">–</p>
        )}
      </SectionCard>
    </div>
  )
}

const SessionsTab: React.FC<TabContentProps> = ({
  schedule,
  lookups,
  onReschedule,
}) => {
  const { t } = useAppTranslation()
  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'
  const td = 'px-3 py-2 text-sm text-gray-800'

  return (
    <SectionCard title={t(`${KEY}.detail.sessions`)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[960px] border-collapse text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              {[
                'session',
                'date',
                'time',
                'mode',
                'venueOrLink',
                'capacity',
                'enrolled',
                'available',
                'assessors',
                'actions',
              ].map((column) => (
                <th key={column} className={th}>
                  {t(`${KEY}.detail.sessionColumns.${column}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {schedule.sessions.map((session) => (
              <tr
                key={session.id}
                className="border-b border-gray-100 align-top"
              >
                <td className={`${td} font-medium`}>{session.name}</td>
                <td className={`${td} whitespace-nowrap`}>
                  {formatDisplayDate(session.date)}
                </td>
                <td className={`${td} whitespace-nowrap`}>
                  {session.startTime} - {session.endTime}
                </td>
                <td className={td}>
                  {lspLabel(t, LSP_SESSION_MODE_LABELS, session.mode)}
                </td>
                <td className={td}>
                  {session.mode === 'OFFLINE' ? (
                    <>
                      {lookups.centerName(session.centerId)}
                      <span className="block text-xs text-gray-500">
                        {lookups.centerAddress(session.centerId)}
                      </span>
                    </>
                  ) : (
                    <ZoomMeetingInfo
                      compact
                      meeting={session.meeting}
                      pending={
                        schedule.status === 'CANCELLED'
                          ? 'cancelled'
                          : 'onPublish'
                      }
                    />
                  )}
                </td>
                <td className={td}>{session.capacity}</td>
                <td className={td}>{session.enrolledCount}</td>
                <td className={td}>
                  {isFull(session.capacity, session.enrolledCount) ? (
                    <span className="font-semibold text-danger-700">
                      {t(`${KEY}.full`)}
                    </span>
                  ) : (
                    availableSeats(session.capacity, session.enrolledCount)
                  )}
                </td>
                <td className={td}>
                  {session.assessorIds.length === 0 ? (
                    <span className="text-warning-700">
                      {t(`${KEY}.noAssessor`)}
                    </span>
                  ) : (
                    session.assessorIds.map(lookups.assessorName).join(', ')
                  )}
                </td>
                <td className={td}>
                  <IconButton
                    label={t(`${KEY}.rowActions.rescheduleSession`, {
                      name: session.name,
                    })}
                    icon={CalendarClock}
                    disabled={!canReschedule(schedule.status)}
                    onClick={() => {
                      onReschedule(session.id)
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  )
}

const AssessorsTab: React.FC<TabContentProps> = ({ schedule, lookups }) => {
  const { t } = useAppTranslation()

  return (
    <div className="space-y-4">
      {schedule.sessions.map((session) => {
        const conflicts = findConflictOfInterest(
          session.assessorIds,
          lookups.assessorCompanyId,
          session.enrolledCompanyIds
        )
        return (
          <SectionCard
            key={session.id}
            title={`${session.name} (${formatDisplayDate(session.date)})`}
          >
            {session.assessorIds.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-warning-700">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                {t(`${KEY}.detail.noAssessors`)}
              </p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {session.assessorIds.map((assessorId) => (
                  <li
                    key={assessorId}
                    className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
                  >
                    <span>
                      <span className="font-medium text-gray-900">
                        {lookups.assessorName(assessorId)}
                      </span>
                      <span className="block text-xs text-gray-500">
                        {lookups.assessorCompanyName(assessorId)}
                      </span>
                    </span>
                    {conflicts.includes(assessorId) && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-warning-100 px-2.5 py-0.5 text-xs font-semibold text-warning-800">
                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                        {t(`${KEY}.detail.conflictFlag`)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        )
      })}
    </div>
  )
}

const HistoryTab: React.FC<{ scheduleId: string }> = ({ scheduleId }) => {
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error } =
    useGetScheduleHistoryQuery(scheduleId)

  return (
    <SectionCard title={t(`${KEY}.detail.history`)}>
      {isLoading ? (
        <div
          className="h-24 animate-pulse rounded bg-gray-100"
          aria-busy="true"
        />
      ) : isError ? (
        <p role="alert" className="text-sm text-danger-800">
          {getErrorMessage(t, error, `${KEY}.errors.loadHistory`)}
        </p>
      ) : (
        <ScheduleHistoryTable items={data ?? []} />
      )}
    </SectionCard>
  )
}

const ScheduleDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const lookups = useScheduleLookups()

  const { data: schedule, isLoading, isError, error } = useGetScheduleQuery(id)
  const [reschedule, { isLoading: isRescheduling }] =
    useRescheduleSessionMutation()
  const [cancelSchedule, { isLoading: isCancelling }] =
    useCancelScheduleMutation()
  const [setOpenState, { isLoading: isChangingState }] =
    useSetScheduleOpenStateMutation()

  const [tab, setTab] = useState<TabKey>('overview')
  const [rescheduleOpen, setRescheduleOpen] = useState(false)
  const [rescheduleSessionId, setRescheduleSessionId] = useState<
    string | undefined
  >(undefined)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [openStateOpen, setOpenStateOpen] = useState(false)

  const backLink = (
    <Link
      to={AppPaths.LSP_SCHEDULES}
      className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t(`${KEY}.back`)}
    </Link>
  )

  if (isLoading) {
    return (
      <div aria-busy="true">
        {backLink}
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-64 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    )
  }

  if (isError || !schedule) {
    return (
      <div>
        {backLink}
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          {getErrorMessage(t, error, `${KEY}.errors.loadDetail`)}
        </div>
      </div>
    )
  }

  const enrolledCount = sumOf(schedule.sessions, (s) => s.enrolledCount)
  const reopening = canReopen(schedule.status)

  const handleReschedule = async (
    payload: Omit<RescheduleLspSessionArgs, 'scheduleId'>
  ) => {
    try {
      await reschedule({ ...payload, scheduleId: schedule.id }).unwrap()
      showSuccessToast(t(`${KEY}.toast.rescheduled`))
      setRescheduleOpen(false)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.reschedule`))
    }
  }

  const handleCancel = async (reason: string, notify: boolean) => {
    try {
      await cancelSchedule({ id: schedule.id, reason, notify }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.cancelled`, { code: schedule.scheduleCode })
      )
      setCancelOpen(false)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.cancel`))
    }
  }

  const handleOpenState = async () => {
    try {
      await setOpenState({ id: schedule.id, open: reopening }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.${reopening ? 'reopened' : 'closed'}`, {
          code: schedule.scheduleCode,
        })
      )
      setOpenStateOpen(false)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.openState`))
    }
  }

  const tabProps: TabContentProps = {
    schedule,
    lookups,
    onReschedule: (sessionId) => {
      setRescheduleSessionId(sessionId)
      setRescheduleOpen(true)
    },
  }

  return (
    <div>
      {backLink}

      <PageHeader
        title={schedule.name}
        description={`${schedule.scheduleCode} · ${schedule.scheme}`}
        actions={
          <div className="flex flex-wrap items-center gap-1">
            <StatusBadge status={schedule.status} />
            <IconButton
              label={t(`${KEY}.rowActions.edit`, { name: schedule.name })}
              icon={Pencil}
              disabled={!canEdit(schedule.status)}
              onClick={() => {
                void navigate(lspScheduleEditPath(schedule.id))
              }}
            />
            <IconButton
              label={t(`${KEY}.rowActions.reschedule`, { name: schedule.name })}
              icon={CalendarClock}
              disabled={!canReschedule(schedule.status)}
              onClick={() => {
                setRescheduleSessionId(undefined)
                setRescheduleOpen(true)
              }}
            />
            <IconButton
              label={t(`${KEY}.rowActions.cancel`, { name: schedule.name })}
              icon={XCircle}
              tone="danger"
              disabled={!canCancel(schedule.status)}
              onClick={() => {
                setCancelOpen(true)
              }}
            />
            <IconButton
              label={t(`${KEY}.rowActions.${reopening ? 'reopen' : 'close'}`, {
                name: schedule.name,
              })}
              icon={reopening ? LockOpen : Lock}
              tone={reopening ? 'success' : 'warning'}
              disabled={!reopening && !canClose(schedule.status)}
              onClick={() => {
                setOpenStateOpen(true)
              }}
            />
          </div>
        }
      />

      <div
        role="tablist"
        aria-label={t(`${KEY}.detail.tabs.label`)}
        className="mb-4 flex gap-1 overflow-x-auto border-b border-gray-200"
      >
        {TABS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`schedule-tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`schedule-panel-${key}`}
            onClick={() => {
              setTab(key)
            }}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === key
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {t(`${KEY}.detail.tabs.${key}`)}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`schedule-panel-${tab}`}
        aria-labelledby={`schedule-tab-${tab}`}
      >
        {tab === 'overview' && <OverviewTab {...tabProps} />}
        {tab === 'sessions' && <SessionsTab {...tabProps} />}
        {tab === 'assessors' && <AssessorsTab {...tabProps} />}
        {tab === 'history' && <HistoryTab scheduleId={schedule.id} />}
      </div>

      <RescheduleDialog
        scheduleId={rescheduleOpen ? schedule.id : null}
        {...(rescheduleSessionId ? { sessionId: rescheduleSessionId } : {})}
        isSubmitting={isRescheduling}
        onClose={() => {
          setRescheduleOpen(false)
        }}
        onConfirm={(payload) => {
          void handleReschedule(payload)
        }}
      />

      <CancelScheduleDialog
        target={
          cancelOpen
            ? {
                id: schedule.id,
                scheduleCode: schedule.scheduleCode,
                name: schedule.name,
                enrolledCount,
              }
            : null
        }
        isSubmitting={isCancelling}
        onClose={() => {
          setCancelOpen(false)
        }}
        onConfirm={(reason, notify) => {
          void handleCancel(reason, notify)
        }}
      />

      <ConfirmationDialog
        isOpen={openStateOpen}
        onClose={() => {
          if (!isChangingState) setOpenStateOpen(false)
        }}
        onConfirm={() => {
          void handleOpenState()
        }}
        title={t(
          `${KEY}.openStateDialog.${reopening ? 'reopenTitle' : 'closeTitle'}`
        )}
        message={t(
          `${KEY}.openStateDialog.${reopening ? 'reopenMessage' : 'closeMessage'}`,
          { code: schedule.scheduleCode }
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

export default ScheduleDetailPage
