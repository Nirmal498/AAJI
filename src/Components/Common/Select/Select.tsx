import type { SelectHTMLAttributes } from 'react'

interface Option {
  value: string | number
  label: string
  disabled?: boolean
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string | undefined
  helperText?: string
  options: Option[]
  placeholder?: string
  fullWidth?: boolean
}

export default function Select({
  label,
  error,
  helperText,
  options,
  placeholder,
  fullWidth = false,
  className = '',
  ...props
}: SelectProps) {
  const baseClasses =
    'block w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 transition-colors duration-200 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed'

  const errorClasses = error
    ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500'
    : ''

  const widthClass = fullWidth ? 'w-full' : ''

  const combinedClasses =
    `${baseClasses} ${errorClasses} ${widthClass} ${className}`.trim()

  return (
    <div className={widthClass}>
      {label && (
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {label}
          {props.required && <span className="ml-1 text-danger-600">*</span>}
        </label>
      )}
      <select className={combinedClasses} {...props}>
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-danger-600">{error}</p>}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  )
}
