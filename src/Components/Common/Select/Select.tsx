import type { SelectHTMLAttributes } from 'react'

import SearchableSelect, {
  type SearchableSelectProps,
  type SelectOption,
} from './SearchableSelect'

export type { SelectOption }

interface NativeOption {
  value: string | number
  label: string
  disabled?: boolean
}

interface NativeSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Native `<select>`. `onChange` receives the change event. */
  searchable?: false
  label?: string
  error?: string | undefined
  helperText?: string
  options: NativeOption[]
  placeholder?: string
  fullWidth?: boolean
}

/**
 * `searchable` renders a search box above the options, for long lists such as
 * companies or cities. `onChange` then receives the selected value, not an
 * event.
 */
type SelectProps =
  NativeSelectProps | (SearchableSelectProps & { searchable: true })

const NativeSelect: React.FC<NativeSelectProps> = ({
  label,
  error,
  helperText,
  options,
  placeholder,
  fullWidth = false,
  className = '',
  searchable: _searchable,
  ...props
}) => {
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

const Select: React.FC<SelectProps> = (props) => {
  if (props.searchable === true) {
    const { searchable: _searchable, ...searchableProps } = props
    return <SearchableSelect {...searchableProps} />
  }
  return <NativeSelect {...props} />
}

export default Select
