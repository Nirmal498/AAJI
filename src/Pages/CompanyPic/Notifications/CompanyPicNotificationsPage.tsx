import { Bell, Clock, type LucideIcon, Mail, Phone } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'

const KEY = 'companyPic.notifications'

interface Notification {
  id: string
  title: string
  body: string
  type: 'info' | 'success' | 'warning' | 'danger'
  read: boolean
  createdAt: string
  icon: LucideIcon
}

const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    title: 'Agent Approved',
    body: 'Agent registration UC-ABC-001 has been approved by AAJI Admin.',
    type: 'success',
    read: false,
    createdAt: '2026-12-07T09:30:00Z',
    icon: Mail,
  },
  {
    id: 'n2',
    title: 'Deposit Returned',
    body: 'Your top-up deposit DP-2026-042 was returned. Please resubmit.',
    type: 'warning',
    read: false,
    createdAt: '2026-12-06T14:15:00Z',
    icon: Phone,
  },
  {
    id: 'n3',
    title: 'Enrollment Confirmation',
    body: 'Candidate John Doe has been enrolled in Assessment Schedule SCH-101.',
    type: 'info',
    read: true,
    createdAt: '2026-12-05T11:00:00Z',
    icon: Bell,
  },
  {
    id: 'n4',
    title: 'Scheme Assignment Updated',
    body: 'Your scheme assignment for agent UC-XYZ-009 has been updated.',
    type: 'info',
    read: true,
    createdAt: '2026-12-04T16:45:00Z',
    icon: Clock,
  },
]

const TYPE_BADGE: Record<Notification['type'], string> = {
  info: 'bg-info-100 text-info-700',
  success: 'bg-success-100 text-success-700',
  warning: 'bg-warning-100 text-warning-700',
  danger: 'bg-danger-100 text-danger-700',
}

const CompanyPicNotificationsPage: React.FC = () => {
  const { t } = useAppTranslation()

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
        actions={
          <Button size="sm" variant="ghost">
            {t(`${KEY}.markAllRead`)}
          </Button>
        }
      />

      <div className="space-y-3">
        {NOTIFICATIONS.map((notification) => (
          <div
            key={notification.id}
            className={`flex items-start gap-3 rounded-lg border p-4 ${
              notification.read
                ? 'border-gray-200 bg-white'
                : 'border-primary-200 bg-primary-50'
            }`}
          >
            <span className="flex shrink-0 items-center justify-center h-8 w-8 rounded-lg bg-primary-100 text-primary-600">
              <notification.icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-gray-900">
                  {notification.title}
                </p>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${TYPE_BADGE[notification.type]}`}
                >
                  {t(`${KEY}.types.${notification.type}`)}
                </span>
              </div>
              <p className="mt-1 text-sm text-gray-600 leading-relaxed">
                {notification.body}
              </p>
              <time className="mt-2 text-xs text-gray-500 block">
                {new Date(notification.createdAt).toLocaleString()}
              </time>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default CompanyPicNotificationsPage
