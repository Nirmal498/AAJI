import type { LucideIcon } from 'lucide-react'
import type React from 'react'

type Tone = 'neutral' | 'success' | 'danger' | 'warning'

const TONES: Record<Tone, string> = {
  neutral: 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
  success: 'text-success-700 hover:bg-success-50',
  danger: 'text-danger-700 hover:bg-danger-50',
  warning: 'text-warning-700 hover:bg-warning-50',
}

interface IconButtonProps {
  label: string
  icon: LucideIcon
  onClick: () => void
  tone?: Tone
  /** Looks disabled and ignores clicks, but keeps the tooltip readable */
  disabled?: boolean
}

/** Compact icon-only action for table rows. The label is the accessible name and tooltip. */
const IconButton: React.FC<IconButtonProps> = ({
  label,
  icon: Icon,
  onClick,
  tone = 'neutral',
  disabled = false,
}) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    aria-disabled={disabled || undefined}
    onClick={disabled ? undefined : onClick}
    className={`inline-flex h-8 w-8 items-center justify-center rounded transition-colors focus:ring-2 focus:ring-primary-300 focus:outline-none ${
      disabled ? 'cursor-not-allowed text-gray-300' : TONES[tone]
    }`}
  >
    <Icon className="h-4 w-4" aria-hidden="true" />
  </button>
)

export default IconButton
