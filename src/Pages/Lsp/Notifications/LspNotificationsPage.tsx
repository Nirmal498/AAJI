import {
  Award,
  Bell,
  CalendarClock,
  CalendarX,
  ClipboardCheck,
  ClipboardList,
  type LucideIcon,
  MailWarning,
  UserPlus,
  Users,
} from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  useGetLspNotificationsQuery,
  useMarkAllLspNotificationsReadMutation,
} from '@project/Store/Api/lsp.api'
import type {
  LspNotification,
  LspNotificationEvent,
  LspNotificationType,
} from '@project/Types/Features/lsp'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'

const KEY = 'lsp.notifications'
const SKELETON_ROWS = 4

const EVENT_ICONS: Record<LspNotificationEvent, LucideIcon> = {
  APL_SUBMITTED: ClipboardList,
  APL_RESUBMITTED: ClipboardList,
  ENROLLMENT_REQUESTED: UserPlus,
  SESSION_FULL: Users,
  SESSION_NO_ASSESSOR: Users,
  SESSION_REMINDER: CalendarClock,
  SESSION_CANCELLED: CalendarX,
  INVITATION_FAILED: MailWarning,
  EVALUATION_SUBMITTED: ClipboardCheck,
  CERTIFICATE_ISSUED: Award,
}

const TYPE_BADGE: Record<LspNotificationType, string> = {
  info: 'bg-info-100 text-info-700',
  success: 'bg-success-100 text-success-700',
  warning: 'bg-warning-100 text-warning-700',
  danger: 'bg-danger-100 text-danger-700',
}

/** Dates in the params are ISO. Show them the way the rest of the panel does. */
const textParams = (
  params: LspNotification['params']
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(params).map(([name, value]) => [
      name,
      name === 'date' ? formatDisplayDate(value) : value,
    ])
  )

const LspNotificationsPage: React.FC = () => {
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error, refetch } =
    useGetLspNotificationsQuery()
  const [markAllRead, { isLoading: isMarking }] =
    useMarkAllLspNotificationsReadMutation()

  const hasUnread = (data ?? []).some((item) => !item.read)

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
        actions={
          <Button
            size="sm"
            variant="ghost"
            disabled={!hasUnread || isMarking}
            onClick={() => {
              void markAllRead()
            }}
          >
            {t(`${KEY}.markAllRead`)}
          </Button>
        }
      />

      {isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{getErrorMessage(t, error, `${KEY}.errors.load`)}</p>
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
        <div className="space-y-3">
          {isLoading &&
            Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-lg border border-gray-200 bg-gray-100"
              />
            ))}

          {data?.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-12 text-center">
              <Bell className="h-10 w-10 text-gray-300" aria-hidden="true" />
              <p className="text-sm text-gray-600">{t(`${KEY}.empty`)}</p>
            </div>
          )}

          {data?.map((notification) => {
            const Icon = EVENT_ICONS[notification.event] satisfies LucideIcon
            const params = textParams(notification.params)
            return (
              <div
                key={notification.id}
                className={`flex items-start gap-3 rounded-lg border p-4 ${
                  notification.read
                    ? 'border-gray-200 bg-white'
                    : 'border-primary-200 bg-primary-50'
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-100 text-primary-600">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">
                      {t(`${KEY}.events.${notification.event}.title`)}
                    </p>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${TYPE_BADGE[notification.type]}`}
                    >
                      {t(`${KEY}.types.${notification.type}`)}
                    </span>
                    {!notification.read && (
                      <span className="rounded bg-primary-600 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                        {t(`${KEY}.unread`)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">
                    {t(`${KEY}.events.${notification.event}.body`, params)}
                  </p>
                  <time
                    dateTime={notification.createdAt}
                    className="mt-2 block text-xs text-gray-500"
                  >
                    {formatDisplayDateTime(notification.createdAt)}
                  </time>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default LspNotificationsPage
