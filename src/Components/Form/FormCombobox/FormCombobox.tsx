import {
  type Control,
  type FieldPath,
  type FieldValues,
  type RegisterOptions,
  useController,
} from 'react-hook-form'
import type React from 'react'

import Combobox, {
  type ComboboxOption,
} from '@project/Components/Common/Combobox'

interface FormComboboxProps<T extends FieldValues> {
  name: FieldPath<T>
  control: Control<T>
  rules?: Omit<
    RegisterOptions<T, FieldPath<T>>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  label?: string
  options: ComboboxOption[]
  placeholder?: string
  fullWidth?: boolean
  disabled?: boolean
}

/**
 * React Hook Form wrapper of `Combobox`. Use it instead of `FormSelect` for
 * long option lists such as companies and cities.
 */
const FormCombobox = <T extends FieldValues>({
  name,
  control,
  rules,
  label,
  options,
  placeholder,
  fullWidth = false,
  disabled = false,
}: FormComboboxProps<T>): React.ReactElement => {
  const { field, fieldState } = useController({
    name,
    control,
    ...(rules ? { rules } : {}),
  })

  return (
    <div className="form-select mb-4">
      <Combobox
        name={field.name}
        buttonRef={field.ref}
        label={label}
        options={options}
        value={field.value}
        onChange={field.onChange}
        onBlur={field.onBlur}
        placeholder={placeholder}
        error={fieldState.error?.message}
        fullWidth={fullWidth}
        disabled={disabled}
      />
    </div>
  )
}

export default FormCombobox
