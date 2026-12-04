import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'

interface FormTextareaProps {
  label?: string
  error?: FieldError | undefined
  helperText?: string
  registration: UseFormRegisterReturn
  fullWidth?: boolean
  id?: string
  placeholder?: string
  rows?: number
}

export default function FormTextarea({
  label,
  error,
  helperText,
  registration,
  fullWidth = false,
  id,
  placeholder,
  rows = 4,
  ...props
}: FormTextareaProps) {
  const fieldId = id ?? registration.name
  const errorMessage = error?.message

  return (
    <div className={`form-textarea mb-4 ${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        rows={rows}
        placeholder={placeholder}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className="block w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-gray-900 placeholder-gray-500 transition-colors duration-200 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed"
        {...registration}
        {...props}
      />
      {error && (
        <p
          id={`${fieldId}-error`}
          className="mt-1 text-sm text-danger-600"
          role="alert"
        >
          {errorMessage}
        </p>
      )}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  )
}
