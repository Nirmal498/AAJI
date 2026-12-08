import { Laptop, MapPin, UserX } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import type { AssessmentSchedule } from '@project/Types/Features/companyPic'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'

const KEY = 'companyPic.candidateEnrollment'

interface ScheduleCardProps {
  schedule: AssessmentSchedule
  selected: boolean
  /** Why the card cannot be chosen, when it cannot */
  disabledReason?: string | undefined
  onSelect: () => void
}

/**
 * One assessment schedule as a selectable card: dates, mode and venue, how
 * many seats this company can still use, and the waitlist.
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
  const blockedSeats = schedule.seatsLeft - schedule.usableSeats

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
        <div>
          <p className="text-sm font-semibold text-gray-900">{dates}</p>
          <p className="mt-0.5 font-mono text-xs text-gray-500">
            {schedule.code}
          </p>
        </div>
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
          {schedule.scheme}
        </span>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-sm text-gray-700">
        {schedule.mode === 'ONLINE' ? (
          <Laptop className="h-4 w-4 text-gray-400" aria-hidden="true" />
        ) : (
          <MapPin className="h-4 w-4 text-gray-400" aria-hidden="true" />
        )}
        {schedule.venue
          ? `${schedule.venue.name}, ${schedule.venue.city}`
          : t(`${KEY}.mode.ONLINE`)}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        {t(`${KEY}.schedule.sessions`, { count: schedule.sessions.length })}
        {' · '}
        {t(`${KEY}.schedule.closes`, {
          date: formatDisplayDateTime(schedule.registrationClosesAt),
        })}
      </p>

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
        {!disabled && blockedSeats > 0 && (
          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
            <UserX className="h-3.5 w-3.5" aria-hidden="true" />
            {t(`${KEY}.schedule.conflictSeats`, { count: blockedSeats })}
          </p>
        )}
      </div>
    </button>
  )
}

export default ScheduleCard
