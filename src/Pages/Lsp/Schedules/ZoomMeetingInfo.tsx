import { Video } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import type { LspOnlineMeeting } from '@project/Types/Features/lsp'

const KEY = 'lsp.schedules.zoom'

/** When the Zoom meeting will be created, for sessions that have none yet. */
export type ZoomPendingReason = 'onPublish' | 'onSave' | 'cancelled'

interface ZoomMeetingInfoProps {
  meeting: LspOnlineMeeting | null
  /** Shown when `meeting` is null */
  pending: ZoomPendingReason
  /** Smaller, for table cells */
  compact?: boolean
}

/**
 * Read-only Zoom meeting of an online session. The platform creates the
 * meeting through the Zoom API, so there is nothing to type in.
 */
const ZoomMeetingInfo: React.FC<ZoomMeetingInfoProps> = ({
  meeting,
  pending,
  compact = false,
}) => {
  const { t } = useAppTranslation()

  if (!meeting) {
    return (
      <p
        className={`flex items-start gap-2 text-gray-600 ${compact ? 'text-xs' : 'mb-4 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 text-sm'}`}
      >
        <Video className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {t(`${KEY}.pending.${pending}`)}
      </p>
    )
  }

  if (compact) {
    return (
      <span className="block text-sm">
        <a
          href={meeting.joinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary-700 hover:underline"
        >
          {t(`${KEY}.join`)}
        </a>
        <span className="block text-xs text-gray-500">
          {t(`${KEY}.meetingId`)}: {meeting.meetingId} · {t(`${KEY}.passcode`)}:{' '}
          {meeting.passcode}
        </span>
      </span>
    )
  }

  return (
    <div className="mb-4 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm">
      <p className="mb-2 flex items-center gap-2 font-medium text-gray-900">
        <Video className="h-4 w-4" aria-hidden="true" />
        {t(`${KEY}.title`)}
      </p>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr]">
        <dt className="text-gray-500">{t(`${KEY}.joinUrl`)}</dt>
        <dd className="break-all">
          <a
            href={meeting.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-700 hover:underline"
          >
            {meeting.joinUrl}
          </a>
        </dd>
        <dt className="text-gray-500">{t(`${KEY}.meetingId`)}</dt>
        <dd>{meeting.meetingId}</dd>
        <dt className="text-gray-500">{t(`${KEY}.passcode`)}</dt>
        <dd>{meeting.passcode}</dd>
      </dl>
      <p className="mt-2 text-xs text-gray-500">{t(`${KEY}.autoNote`)}</p>
    </div>
  )
}

export default ZoomMeetingInfo
