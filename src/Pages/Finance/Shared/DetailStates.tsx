import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'

export const BackLink: React.FC<{ to: string; label: string }> = ({
  to,
  label,
}) => (
  <Link
    to={to}
    className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
  >
    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    {label}
  </Link>
)

/** Skeleton shown while a detail page loads. */
export const DetailLoading: React.FC<{ backLink: ReactNode }> = ({
  backLink,
}) => (
  <div aria-busy="true">
    {backLink}
    <div className="space-y-4">
      <div className="h-24 animate-pulse rounded-lg bg-gray-200" />
      <div className="h-64 animate-pulse rounded-lg bg-gray-200" />
    </div>
  </div>
)

/** Error panel shown when a detail page cannot load its record. */
export const DetailError: React.FC<{
  backLink: ReactNode
  message: string
}> = ({ backLink, message }) => (
  <div>
    {backLink}
    <div
      role="alert"
      className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
    >
      {message}
    </div>
  </div>
)

/** Error panel with a retry button, above a list. */
export const ListError: React.FC<{
  message: string
  retryLabel: string
  onRetry: () => void
}> = ({ message, retryLabel, onRetry }) => (
  <div
    role="alert"
    className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
  >
    <p>{message}</p>
    <Button className="mt-3" size="sm" variant="danger" onClick={onRetry}>
      {retryLabel}
    </Button>
  </div>
)

/** Header card at the top of a detail page. */
export const DetailHeader: React.FC<{
  title: string
  subtitle?: ReactNode
  badges?: ReactNode
  actions?: ReactNode
}> = ({ title, subtitle, badges, actions }) => (
  <header className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
    <div className="min-w-0">
      <h1 className="text-xl font-semibold break-words text-gray-900">
        {title}
      </h1>
      {subtitle && <p className="mt-0.5 text-sm text-gray-600">{subtitle}</p>}
      {badges && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600">
          {badges}
        </div>
      )}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </header>
)
