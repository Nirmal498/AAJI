import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'

interface FormFileUploadProps {
  label?: string
  error?: FieldError | undefined
  helperText?: string
  registration: UseFormRegisterReturn
  fullWidth?: boolean
  id?: string
  accept?: string
}

export default function FormFileUpload({
  label,
  error,
  helperText,
  registration,
  fullWidth = false,
  id,
  accept = 'image/*',
  ...props
}: FormFileUploadProps) {
  const fieldId = id ?? registration.name
  const errorMessage = error?.message

  return (
    <div className={`form-file-upload mb-4 ${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}
      <div className="flex items-center gap-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 px-6 py-4 hover:border-primary-500 hover:bg-primary-50 transition-colors">
        <input
          id={fieldId}
          type="file"
          accept={accept}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className="sr-only"
          {...registration}
          {...props}
        />
        <label
          htmlFor={fieldId}
          className="flex flex-col items-center gap-2 cursor-pointer"
        >
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
            />
          </svg>
          <span className="text-sm text-gray-600 font-medium">Choose file</span>
        </label>
      </div>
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
