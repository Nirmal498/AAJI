import type { FieldError, UseFormRegisterReturn } from 'react-hook-form'
import type React from 'react'
import type { InputHTMLAttributes } from 'react'

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Visible label text rendered above the input. */
  label: string
  /** Field error from RHF's `formState.errors`. Renders the message when present. */
  error?: FieldError | undefined
  /** Return value of `register('fieldName')` — wires RHF into the input. */
  registration: UseFormRegisterReturn
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  registration,
  id,
  ...inputProps
}) => {
  // Fall back to the field name as the id so label htmlFor always works
  const fieldId = id ?? registration.name

  return (
    <div className="form-field">
      <label htmlFor={fieldId} className="form-field__label">
        {label}
      </label>
      <input
        id={fieldId}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`form-field__input${error ? ' form-field__input--error' : ''}`}
        {...inputProps}
        {...registration}
      />
      {error && (
        <span
          id={`${fieldId}-error`}
          role="alert"
          className="form-field__error"
        >
          {error.message}
        </span>
      )}
    </div>
  )
}

export default FormField
