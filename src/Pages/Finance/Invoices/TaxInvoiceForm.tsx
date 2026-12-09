import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'
import { z } from 'zod'

import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { useAppTranslation } from '@project/i18n'
import { todayIso } from '@project/Mocks/CompanyPic/companyPicDeposits'
import {
  digitsOnly,
  TAX_INVOICE_PATTERN,
} from '@project/Mocks/Finance/financeInvoices'

const KEY = 'finance.invoiceDetail.taxForm'

interface FormValues {
  taxInvoiceNumber: string
  taxInvoiceDate: string
}

interface TaxInvoiceFormProps {
  /** yyyy-mm-dd, the earliest allowed tax invoice date */
  minDate: string
  isSubmitting: boolean
  onSubmit: (values: FormValues) => void
}

/** Records the tax invoice (Faktur Pajak) number against an issued invoice. */
const TaxInvoiceForm: React.FC<TaxInvoiceFormProps> = ({
  minDate,
  isSubmitting,
  onSubmit,
}) => {
  const { t } = useAppTranslation()
  const today = todayIso()
  const schema = z.object({
    taxInvoiceNumber: z
      .string()
      .trim()
      .min(1, 'finance.validation.taxInvoiceNumberRequired')
      .refine(
        (value) => TAX_INVOICE_PATTERN.test(digitsOnly(value)),
        'finance.validation.taxInvoiceNumberInvalid'
      ),
    taxInvoiceDate: z
      .string()
      .min(1, 'finance.validation.taxInvoiceDateRequired')
      .refine(
        (value) => value >= minDate && value <= today,
        'finance.validation.taxInvoiceDateRange'
      ),
  })
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { taxInvoiceNumber: '', taxInvoiceDate: today },
  })

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event)
      }}
      className="space-y-3"
    >
      <Input
        label={t(`${KEY}.number`)}
        placeholder={t(`${KEY}.numberPlaceholder`)}
        helperText={t(`${KEY}.numberHint`)}
        inputMode="numeric"
        autoComplete="off"
        fullWidth
        {...register('taxInvoiceNumber')}
        error={
          errors.taxInvoiceNumber?.message
            ? t(errors.taxInvoiceNumber.message)
            : undefined
        }
      />
      <Input
        type="date"
        label={t(`${KEY}.date`)}
        min={minDate}
        max={today}
        fullWidth
        {...register('taxInvoiceDate')}
        error={
          errors.taxInvoiceDate?.message
            ? t(errors.taxInvoiceDate.message)
            : undefined
        }
      />
      <Button type="submit" size="sm" isLoading={isSubmitting}>
        {t(`${KEY}.submit`)}
      </Button>
    </form>
  )
}

export default TaxInvoiceForm
