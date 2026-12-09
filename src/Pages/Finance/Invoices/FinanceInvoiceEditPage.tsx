import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'
import { z } from 'zod'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import Textarea from '@project/Components/Common/Textarea'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  digitsOnly,
  NPWP_PATTERN,
} from '@project/Mocks/Finance/financeInvoices'
import { financeInvoiceDetailPath } from '@project/Routes/paths'
import {
  useGetInvoiceQuery,
  useUpdateInvoiceMutation,
} from '@project/Store/Api/finance.api'
import type { InvoiceDetail } from '@project/Types/Features/finance'
import { money } from '@project/Utils/financeLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import { BackLink, DetailError, DetailLoading } from '../Shared/DetailStates'

const KEY = 'finance.invoiceEdit'
const LIMITS = { name: 150, address: 300, notes: 500 }

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'finance.validation.billToNameRequired')
    .max(LIMITS.name, 'finance.validation.tooLong'),
  npwp: z
    .string()
    .trim()
    .min(1, 'finance.validation.npwpRequired')
    .refine(
      (value) => NPWP_PATTERN.test(digitsOnly(value)),
      'finance.validation.npwpInvalid'
    ),
  address: z
    .string()
    .trim()
    .min(1, 'finance.validation.billToAddressRequired')
    .max(LIMITS.address, 'finance.validation.tooLong'),
  notes: z.string().trim().max(LIMITS.notes, 'finance.validation.tooLong'),
})

type FormValues = z.infer<typeof schema>

const EditForm: React.FC<{ invoice: InvoiceDetail }> = ({ invoice }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [update, { isLoading }] = useUpdateInvoiceMutation()
  const detailPath = financeInvoiceDetailPath(invoice.id)
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: invoice.billTo.name,
      npwp: invoice.billTo.npwp,
      address: invoice.billTo.address,
      notes: invoice.notes ?? '',
    },
  })

  const errorText = (key: keyof FormValues) => {
    const message = errors[key]?.message
    return message
      ? t(message, { max: LIMITS[key as keyof typeof LIMITS] })
      : undefined
  }

  const onSubmit = async (values: FormValues) => {
    try {
      await update({
        id: invoice.id,
        billTo: {
          name: values.name,
          npwp: values.npwp,
          address: values.address,
        },
        notes: values.notes,
      }).unwrap()
      showSuccessToast(t(`${KEY}.toast`, { number: invoice.invoiceNumber }))
      void navigate(detailPath)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, 'finance.errors.invoiceFailed'))
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event)
      }}
      className="max-w-3xl space-y-4"
    >
      <SectionCard title={t(`${KEY}.sections.billTo`)}>
        <div className="space-y-3">
          <Input
            label={t(`${KEY}.fields.name`)}
            fullWidth
            {...register('name')}
            error={errorText('name')}
          />
          <Input
            label={t(`${KEY}.fields.npwp`)}
            helperText={t(`${KEY}.fields.npwpHint`)}
            inputMode="numeric"
            fullWidth
            {...register('npwp')}
            error={errorText('npwp')}
          />
          <Textarea
            label={t(`${KEY}.fields.address`)}
            rows={3}
            fullWidth
            {...register('address')}
            error={errorText('address')}
          />
        </div>
      </SectionCard>

      <SectionCard title={t(`${KEY}.sections.notes`)}>
        <Textarea
          label={t(`${KEY}.fields.notes`)}
          rows={3}
          fullWidth
          {...register('notes')}
          error={errorText('notes')}
        />
        <p className="mt-2 text-xs text-gray-600">{t(`${KEY}.amountsHint`)}</p>
      </SectionCard>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          isDisabled={isLoading}
          onClick={() => {
            void navigate(detailPath)
          }}
        >
          {t('finance.common.cancel')}
        </Button>
        <Button type="submit" isLoading={isLoading} isDisabled={!isDirty}>
          {t(`${KEY}.submit`)}
        </Button>
      </div>
    </form>
  )
}

/** "Maintain invoice information": billing details of a draft invoice. */
const FinanceInvoiceEditPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const { data: invoice, isLoading, isError, error } = useGetInvoiceQuery(id)

  const backLink = (
    <BackLink to={financeInvoiceDetailPath(id)} label={t(`${KEY}.back`)} />
  )

  if (isLoading) return <DetailLoading backLink={backLink} />
  if (isError || !invoice) {
    return (
      <DetailError
        backLink={backLink}
        message={getErrorMessage(t, error, 'finance.errors.loadDetail')}
      />
    )
  }

  return (
    <div>
      {backLink}
      <PageHeader
        title={t(`${KEY}.title`, { number: invoice.invoiceNumber })}
        description={t(`${KEY}.description`, {
          company: invoice.companyName,
          amount: money(invoice.totalAmount),
        })}
      />
      {invoice.status === 'DRAFT' ? (
        <EditForm invoice={invoice} />
      ) : (
        <p
          role="status"
          className="rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-700"
        >
          {t(`${KEY}.locked`)}
        </p>
      )}
    </div>
  )
}

export default FinanceInvoiceEditPage
