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
