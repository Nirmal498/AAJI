import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import { lspScheduleDetailPath } from '@project/Routes/paths'
import type { LspCalendarEvent } from '@project/Types/Features/lsp'
import { LSP_SESSION_MODE_LABELS, lspLabel } from '@project/Utils/lspLookups'

import { EVENT_STATUS_CLASSES } from './calendarStyles'
import { isFull } from './scheduleRules'

interface ScheduleCalendarEventProps {
  event: LspCalendarEvent
  /** Compact chip for month cells */
  compact?: boolean
}

/**
 * One session on the calendar: time, scheme, mode and enrolled/capacity.
 * Highlights sessions with no assessor and sessions that are full.
 */
const ScheduleCalendarEvent: React.FC<ScheduleCalendarEventProps> = ({
  event,
  compact = false,
}) => {
  const { t } = useAppTranslation()
  const noAssessor = event.assessorIds.length === 0
  const full = isFull(event.capacity, event.enrolledCount)
  const mode = lspLabel(t, LSP_SESSION_MODE_LABELS, event.mode)

  return (
    <Link
      to={lspScheduleDetailPath(event.scheduleId)}
      title={`${event.scheduleCode} - ${event.scheduleName} (${event.sessionName})`}
      className={`block rounded border px-1.5 py-1 text-xs transition-shadow hover:shadow focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none ${
        EVENT_STATUS_CLASSES[event.scheduleStatus]
      } ${full ? 'ring-2 ring-danger-400' : ''}`}
    >
      <span className="flex items-center gap-1 font-semibold">
        {noAssessor && (
          <AlertTriangle
            className="h-3 w-3 shrink-0 text-warning-600"
            aria-label={t('lsp.schedules.calendar.noAssessor')}
          />
        )}
        {event.startTime}-{event.endTime}
      </span>
      <span className="block truncate">
        {event.scheme} · {mode} · {event.enrolledCount}/{event.capacity}
        {full && ` · ${t('lsp.schedules.full')}`}
      </span>
      {!compact && (
        <span className="block truncate text-[11px] opacity-80">
          {event.scheduleCode} · {event.sessionName}
        </span>
      )}
    </Link>
  )
}

export default ScheduleCalendarEvent
