import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'

interface FormCheckboxProps {
  label?: string
  error?: FieldError | undefined
  registration: UseFormRegisterReturn
  id?: string
}

export default function FormCheckbox({
  label,
  error,
  registration,
  id,
  ...props
}: FormCheckboxProps) {
  const fieldId = id ?? registration.name
  const errorMessage = error?.message

  return (
    <div
      className={`form-checkbox mb-4 ${registration.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <div className="flex items-start gap-3">
        <input
          id={fieldId}
          type="checkbox"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className="mt-1 rounded border-gray-300 text-primary-600 focus:ring-primary-500 focus:ring-1"
          {...registration}
          {...props}
        />
        <div>
          {label && (
            <label
              htmlFor={fieldId}
              className="text-sm text-gray-700 cursor-pointer"
            >
              {label}
            </label>
          )}
          {error && (
            <p className="mt-1 text-sm text-danger-600">{errorMessage}</p>
          )}
        </div>
      </div>
    </div>
  )
}
