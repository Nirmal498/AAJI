import { Laptop, MapPin, Shuffle, UserX } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import type { AssessmentSchedule } from '@project/Types/Features/companyPic'
import { FORM_TRACK_LABELS, labelOf } from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'

const KEY = 'companyPic.candidateEnrollment'

interface ScheduleCardProps {
  schedule: AssessmentSchedule
  selected: boolean
  /** Why the card cannot be chosen, when it cannot */
  disabledReason?: string | undefined
  onSelect: () => void
}

const ModeIcon: React.FC<{ mode: AssessmentSchedule['mode'] }> = ({ mode }) =>
  mode === 'ONLINE' ? (
    <Laptop className="h-4 w-4 text-gray-400" aria-hidden="true" />
  ) : mode === 'OFFLINE' ? (
    <MapPin className="h-4 w-4 text-gray-400" aria-hidden="true" />
  ) : (
    <Shuffle className="h-4 w-4 text-gray-400" aria-hidden="true" />
  )

/**
 * One LSP assessment schedule as a selectable card: name, dates, sessions with
 * their mode and venue, the seats this company can still use, and the waitlist.
 */
const ScheduleCard: React.FC<ScheduleCardProps> = ({
  schedule,
  selected,
  disabledReason,
  onSelect,
}) => {
  const { t } = useAppTranslation()
  const disabled = disabledReason !== undefined
  const used = schedule.capacity - schedule.seatsLeft
  const fill =
    schedule.capacity === 0 ? 100 : Math.round((used / schedule.capacity) * 100)
  const dates =
    schedule.startDate === schedule.endDate
      ? formatDisplayDate(schedule.startDate)
      : `${formatDisplayDate(schedule.startDate)} – ${formatDisplayDate(schedule.endDate)}`
  const conflictSessions = schedule.sessions.filter((item) => item.conflict)

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onSelect}
      className={`w-full rounded-lg border p-4 text-left transition-colors focus:ring-2 focus:ring-primary-300 focus:outline-none ${
        disabled
          ? 'cursor-not-allowed border-gray-200 bg-gray-50 opacity-70'
          : selected
            ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
            : 'border-gray-200 bg-white hover:border-primary-300'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">
            {schedule.name}
          </p>
          <p className="mt-0.5 font-mono text-xs text-gray-500">
            {schedule.code} · {dates}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
          {schedule.scheme} ·{' '}
          {labelOf(t, FORM_TRACK_LABELS, schedule.formTrack)}
        </span>
      </div>

      <ul className="mt-3 space-y-1">
        {schedule.sessions.map((session) => (
          <li
            key={session.id}
            className={`flex flex-wrap items-center gap-x-2 text-xs ${session.conflict ? 'text-gray-400 line-through' : 'text-gray-700'}`}
          >
            <ModeIcon mode={session.mode} />
            <span className="font-medium">
              {formatDisplayDate(session.date)} {session.startTime}–
              {session.endTime}
            </span>
            <span>
              {session.venue
                ? `${session.venue.name}, ${session.venue.city}`
                : t(`${KEY}.mode.ONLINE`)}
            </span>
            <span className="text-gray-500">
              {t(`${KEY}.schedule.sessionSeats`, { count: session.seatsLeft })}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-3">
        <div className="flex justify-between text-xs">
          <span className="font-medium text-gray-700">
            {disabled
              ? disabledReason
              : schedule.usableSeats > 0
                ? t(`${KEY}.schedule.seatsLeft`, {
                    count: schedule.usableSeats,
                  })
                : t(`${KEY}.schedule.waitlistOnly`)}
          </span>
          <span className="text-gray-500">
            {used} / {schedule.capacity}
          </span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
          <div
            className={`h-full rounded-full ${fill >= 100 ? 'bg-danger-500' : fill >= 80 ? 'bg-warning-500' : 'bg-primary-500'}`}
            style={{ width: `${String(Math.min(fill, 100))}%` }}
          />
        </div>
        {!disabled && schedule.waitlistCount > 0 && (
          <p className="mt-1 text-xs text-gray-500">
            {t(`${KEY}.schedule.waitlist`, { count: schedule.waitlistCount })}
          </p>
        )}
        {conflictSessions.length > 0 && (
          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
            <UserX className="h-3.5 w-3.5" aria-hidden="true" />
            {t(`${KEY}.schedule.conflictSessions`, {
              count: conflictSessions.length,
            })}
          </p>
        )}
      </div>
    </button>
  )
}

export default ScheduleCard
