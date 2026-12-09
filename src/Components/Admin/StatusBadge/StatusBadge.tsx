import type React from 'react'

import { useAppTranslation } from '@project/i18n'

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-warning-100 text-warning-800',
  APPROVED: 'bg-success-100 text-success-800',
  REJECTED: 'bg-danger-100 text-danger-800',
  RETURNED: 'bg-secondary-100 text-secondary-800',
  NOT_STARTED: 'bg-gray-100 text-gray-700',
  DRAFT: 'bg-gray-100 text-gray-700',
  ASSIGNED: 'bg-success-100 text-success-800',
  PROCESSING: 'bg-primary-100 text-primary-800',
  SUBMITTED: 'bg-primary-100 text-primary-800',
  VERIFIED: 'bg-success-100 text-success-800',
  ELIGIBLE: 'bg-success-100 text-success-800',
  ON_HOLD: 'bg-secondary-100 text-secondary-800',
  ACTIVE: 'bg-success-100 text-success-800',
  INACTIVE: 'bg-gray-100 text-gray-700',
  OPEN: 'bg-success-100 text-success-800',
  CLOSED: 'bg-secondary-100 text-secondary-800',
  IN_PROGRESS: 'bg-primary-100 text-primary-800',
  COMPLETED: 'bg-primary-100 text-primary-800',
  CANCELLED: 'bg-danger-100 text-danger-800',
  PENDING_APPROVAL: 'bg-warning-100 text-warning-800',
  ENROLLED: 'bg-success-100 text-success-800',
  WAITLISTED: 'bg-secondary-100 text-secondary-800',
  TRANSFERRED: 'bg-primary-100 text-primary-800',
  ATTENDED: 'bg-primary-100 text-primary-800',
  NO_SHOW: 'bg-danger-100 text-danger-800',
  CONFIRMED: 'bg-success-100 text-success-800',
  IN_REVIEW: 'bg-primary-100 text-primary-800',
  CLARIFICATION_REQUESTED: 'bg-warning-100 text-warning-800',
  COMPETENT: 'bg-success-100 text-success-800',
  NOT_YET_COMPETENT: 'bg-warning-100 text-warning-800',
  CERTIFIED: 'bg-success-100 text-success-800',
  NOT_APPLICABLE: 'bg-gray-100 text-gray-500',
  QUEUED: 'bg-warning-100 text-warning-800',
  SENT: 'bg-success-100 text-success-800',
  FAILED: 'bg-danger-100 text-danger-800',
  PENDING_SIGN_OFF: 'bg-warning-100 text-warning-800',
  ISSUED: 'bg-primary-100 text-primary-800',
  EMAILED: 'bg-success-100 text-success-800',
}

interface StatusBadgeProps {
  status: string
}

/** Colored pill for any approval, payment or history status code. */
const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { t } = useAppTranslation()
  const key = `admin.status.${status}`
  const translated = t(key)
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        STATUS_STYLES[status] ?? 'bg-gray-100 text-gray-700'
      }`}
    >
      {translated === key ? status : translated}
    </span>
  )
}

export default StatusBadge
