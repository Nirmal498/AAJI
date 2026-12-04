import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'

interface Option {
  value: string | number
  label: string
}

interface FormRadioProps {
  label?: string
  error?: FieldError | undefined
  helperText?: string
  registration: UseFormRegisterReturn
  options: Option[]
  id?: string
  fullWidth?: boolean
}

export default function FormRadio({
  label,
  error,
  helperText,
  registration,
  options,
  id,
  fullWidth = false,
  ...props
}: FormRadioProps) {
  const fieldId = id ?? registration.name
  const errorMessage = error?.message

  return (
    <div className={`form-radio mb-4 ${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label className="mb-2 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="flex flex-col gap-2">
        {options.map((option) => (
          <div
            key={option.value}
            className="flex items-center gap-3 cursor-pointer"
          >
            <input
              id={`${fieldId}-${String(option.value)}`}
              type="radio"
              value={option.value}
              aria-invalid={error ? 'true' : 'false'}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 focus:ring-1"
              {...registration}
              {...props}
            />
            <label
              htmlFor={`${fieldId}-${String(option.value)}`}
              className="text-sm text-gray-700"
            >
              {option.label}
            </label>
          </div>
        ))}
      </div>
      {error && <p className="mt-1 text-sm text-danger-600">{errorMessage}</p>}
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  )
}
