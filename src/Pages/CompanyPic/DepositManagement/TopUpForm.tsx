import { useRef, useState } from 'react'

import { Controller, useForm } from 'react-hook-form'
import { FileText, Upload, X } from 'lucide-react'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { FormInput } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import {
  BANK_REFERENCE_PATTERN,
  MAX_AMOUNT,
  MAX_PROOF_BYTES,
  PROOF_MIME_TYPES,
  todayIso,
} from '@project/Mocks/CompanyPic/companyPicDeposits'
import type {
  SubmitDepositArgs,
  TransferProof,
} from '@project/Types/Features/companyPic'
import { formatCurrency } from '@project/Utils/stringUtils'

import { FIELD_OF_ERROR } from './topUpErrors'

const KEY = 'companyPic.depositManagement'

export interface TopUpValues {
  amount: string
  transferDate: string
  bankReference: string
  proof: TransferProof | null
}

const EMPTY: TopUpValues = {
  amount: '',
  transferDate: '',
  bankReference: '',
  proof: null,
}

/** "50000000" or "50.000.000" → 50000000; anything else → NaN */
const parseAmount = (value: string): number => {
  const digits = value.replace(/[.\s]/g, '')
  return /^\d+$/.test(digits) ? Number(digits) : Number.NaN
}

const formatBytes = (bytes: number): string =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${String(Math.max(1, Math.round(bytes / 1024)))} KB`

interface TopUpFormProps {
  /** Prefilled values, used when correcting a returned top-up */
  defaultValues?: Partial<TopUpValues>
  submitLabel: string
  isSubmitting: boolean
  /**
   * Resolves to `null` on success or to the API error code. A code that
   * belongs to a field is shown on that field.
   */
  onSubmit: (values: SubmitDepositArgs) => Promise<string | null>
  onCancel?: () => void
  /** Clears the form after a successful submit (new top-up) */
  resetOnSuccess?: boolean
  /** Offers a one-click fill of this amount (the current shortfall) */
  suggestedAmount?: number
}

/**
 * Top-up deposit / resubmission form (SOW Module 4): amount, transfer date, bank
 * reference and transfer proof. Rules match the API, so most mistakes are
 * caught before sending.
 */
const TopUpForm: React.FC<TopUpFormProps> = ({
  defaultValues,
  submitLabel,
  isSubmitting,
  onSubmit,
  onCancel,
  resetOnSuccess = false,
  suggestedAmount = 0,
}) => {
  const { t } = useAppTranslation()
  const fileInput = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const today = todayIso()

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TopUpValues>({
    defaultValues: { ...EMPTY, ...defaultValues },
    mode: 'onTouched',
  })

  const required = (field: keyof TopUpValues) =>
    t(`${KEY}.validation.required`, { field: t(`${KEY}.form.${field}`) })

  const toProof = (file: File): TransferProof | string => {
    if (!(PROOF_MIME_TYPES as readonly string[]).includes(file.type)) {
      return t(`${KEY}.errors.proofTypeInvalid`)
    }
    if (file.size > MAX_PROOF_BYTES) {
      return t(`${KEY}.errors.proofTooLarge`)
    }
    return { fileName: file.name, sizeBytes: file.size, mimeType: file.type }
  }

  const submit = async (values: TopUpValues) => {
    if (!values.proof) return
    const code = await onSubmit({
      amount: parseAmount(values.amount),
      transferDate: values.transferDate,
      bankReference: values.bankReference.trim(),
      proof: values.proof,
    })
    if (code === null) {
      if (resetOnSuccess) reset(EMPTY)
      return
    }
    const field = FIELD_OF_ERROR[code]
    if (field) {
      setError(field, { message: t(`${KEY}.errors.${code}`) })
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(submit)(event)
      }}
    >
      <FormInput
        label={`${t(`${KEY}.form.amount`)} *`}
        type="text"
        placeholder="0"
        registration={register('amount', {
          validate: (value) => {
            if (value.trim() === '') return required('amount')
            const amount = parseAmount(value)
            if (Number.isNaN(amount) || amount <= 0) {
              return t(`${KEY}.errors.amountInvalid`)
            }
            return amount <= MAX_AMOUNT || t(`${KEY}.validation.amountTooLarge`)
          },
        })}
        error={errors.amount}
        helperText={t(`${KEY}.form.amountHint`)}
        fullWidth
      />
      {suggestedAmount > 0 && (
        <button
          type="button"
          className="-mt-2 mb-4 inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100 focus:ring-2 focus:ring-primary-300 focus:outline-none"
          onClick={() => {
            setValue('amount', String(suggestedAmount), {
              shouldValidate: true,
              shouldDirty: true,
            })
          }}
        >
          {t(`${KEY}.form.useShortfall`, {
            amount: formatCurrency(suggestedAmount, 'IDR'),
          })}
        </button>
      )}
      <FormInput
        label={`${t(`${KEY}.form.transferDate`)} *`}
        type="date"
        registration={register('transferDate', {
          validate: (value) => {
            if (value === '') return required('transferDate')
            return value <= today || t(`${KEY}.errors.transferDateFuture`)
          },
        })}
        error={errors.transferDate}
        fullWidth
      />
      <FormInput
        label={`${t(`${KEY}.form.bankReference`)} *`}
        placeholder={t(`${KEY}.form.bankReferencePlaceholder`)}
        registration={register('bankReference', {
          validate: (value) => {
            if (value.trim() === '') return required('bankReference')
            return (
              BANK_REFERENCE_PATTERN.test(value.trim()) ||
              t(`${KEY}.errors.bankReferenceInvalid`)
            )
          },
        })}
        error={errors.bankReference}
        helperText={t(`${KEY}.form.bankReferenceHint`)}
        fullWidth
      />

      <Controller
        control={control}
        name="proof"
        rules={{ validate: (value) => value !== null || required('proof') }}
        render={({ field, fieldState }) => {
          const pick = (file: File | undefined) => {
            if (!file) return
            const result = toProof(file)
            if (typeof result === 'string') {
              setError('proof', { message: result })
              return
            }
            field.onChange(result)
          }
          return (
            <div className="mb-4">
              <span className="mb-2 block text-sm font-medium text-gray-700">
                {t(`${KEY}.form.proof`)} *
              </span>
              <input
                ref={fileInput}
                id="topup-proof"
                type="file"
                accept={PROOF_MIME_TYPES.join(',')}
                className="sr-only"
                onChange={(event) => {
                  pick(event.target.files?.[0])
                  event.target.value = ''
                }}
              />
              {field.value ? (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText
                      className="h-5 w-5 shrink-0 text-primary-600"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-gray-900">
                        {field.value.fileName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatBytes(field.value.sizeBytes)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="rounded p-1 text-gray-500 hover:bg-gray-200 hover:text-gray-800"
                    aria-label={t(`${KEY}.form.removeProof`)}
                    onClick={() => {
                      field.onChange(null)
                    }}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="topup-proof"
                  onDragOver={(event) => {
                    event.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => {
                    setIsDragging(false)
                  }}
                  onDrop={(event) => {
                    event.preventDefault()
                    setIsDragging(false)
                    pick(event.dataTransfer.files[0])
                  }}
                  className={`flex min-h-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors ${
                    fieldState.error
                      ? 'border-danger-400 bg-danger-50'
                      : isDragging
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-300 bg-gray-50 hover:border-primary-400 hover:bg-primary-50'
                  }`}
                >
                  <Upload
                    className="h-6 w-6 text-gray-400"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {t(`${KEY}.form.uploadProof`)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {t(`${KEY}.form.proofHint`)}
                  </span>
                </label>
              )}
              {fieldState.error && (
                <p className="mt-1 text-sm text-danger-600" role="alert">
                  {fieldState.error.message}
                </p>
              )}
            </div>
          )
        }}
      />

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            {t('admin.common.cancel')}
          </Button>
        )}
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

export default TopUpForm
