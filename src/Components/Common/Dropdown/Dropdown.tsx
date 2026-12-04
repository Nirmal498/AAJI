import type { HTMLAttributes } from 'react'

interface Option {
  value: string | number
  label: string
  disabled?: boolean
}

interface DropdownProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange'
> {
  label?: string
  error?: string
  helperText?: string
  options: Option[]
  value: string | number | null
  onChange: (value: string | number) => void
  placeholder?: string
  fullWidth?: boolean
  disabled?: boolean
}

export default function Dropdown({
  label,
  error,
  helperText,
  options,
  value,
  onChange: _onChange,
  placeholder,
  fullWidth = false,
  disabled = false,
  className = '',
  ...props
}: DropdownProps) {
  const baseClasses =
    'flex items-center justify-between w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 transition-colors duration-200 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed'

  const errorClasses = error
    ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500'
    : ''

  const widthClass = fullWidth ? 'w-full' : ''

  return (
    <div className={widthClass}>
      {label && (
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div
        className={`${baseClasses} ${errorClasses} ${className}`}
        role="button"
        tabIndex={disabled ? -1 : 0}
        {...props}
      >
        <span className={disabled ? 'text-gray-500' : 'text-gray-700'}>
          {value !== null && value !== ''
            ? (options.find((o) => o.value === value)?.label ?? value)
            : (placeholder ?? 'Select an option')}
        </span>
        <svg
          className="w-4 h-4 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
      {error && <p className="mt-1 text-sm text-danger-600">{error}</p>}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  )
}
