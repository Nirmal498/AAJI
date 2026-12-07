import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { FormInput, FormSelect } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, lookupValueDetailPath } from '@project/Routes/paths'
import {
  useCreateLookupValueMutation,
  useGetLookupValueQuery,
  useUpdateLookupValueMutation,
} from '@project/Store/Api/masterData.api'
import {
  LOOKUP_TYPES,
  LOOKUP_VALUE_STATUSES,
  type LookupType,
  type LookupValue,
  type LookupValueStatus,
  type LookupValueValues,
} from '@project/Types/Features/masterData'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.lookupValues'

/** The type is empty until chosen; `required` blocks submit while it is. */
interface FormValues {
  type: LookupType | ''
  label: string
  status: LookupValueStatus
}

interface LookupValueFormProps {
  /** Present when editing, absent when adding */
  lookupValue?: LookupValue
}

const LookupValueForm: React.FC<LookupValueFormProps> = ({ lookupValue }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createLookupValue, { isLoading: isCreating }] =
    useCreateLookupValueMutation()
  const [updateLookupValue, { isLoading: isUpdating }] =
    useUpdateLookupValueMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      type: lookupValue?.type ?? '',
      label: lookupValue?.label ?? '',
      status: lookupValue?.status ?? 'ACTIVE',
    },
    mode: 'onTouched',
  })

  const required = (field: keyof FormValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const cancelPath = lookupValue
    ? lookupValueDetailPath(lookupValue.id)
    : AppPaths.ADMIN_MASTER_LOOKUP_VALUES

  const onSubmit = async (formValues: FormValues) => {
    const values = formValues as LookupValueValues
    try {
      const saved = lookupValue
        ? await updateLookupValue({ id: lookupValue.id, values }).unwrap()
        : await createLookupValue(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(lookupValueDetailPath(saved.id), { replace: true })
    } catch (error) {
      showErrorToast(getErrorMessage(t, error, `${KEY}.errors.save`))
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event)
      }}
    >
      <SectionCard title={t(`${KEY}.details`)}>
        <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          <FormSelect
            label={`${t(`${KEY}.fields.type`)} *`}
            registration={register('type', required('type'))}
            error={errors.type}
            options={LOOKUP_TYPES.map((type) => ({
              value: type,
              label: t(`${KEY}.types.${type}`),
            }))}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            fullWidth
          />
          <FormInput
            label={`${t(`${KEY}.fields.label`)} *`}
            registration={register('label', required('label'))}
            error={errors.label}
            fullWidth
          />
          <FormSelect
            label={`${t(`${KEY}.fields.status`)} *`}
            registration={register('status', required('status'))}
            error={errors.status}
            options={LOOKUP_VALUE_STATUSES.map((status) => ({
              value: status,
              label: t(`admin.status.${status}`),
            }))}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            fullWidth
          />
        </div>
      </SectionCard>

      <div className="mt-4 flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={isSaving}
          onClick={() => {
            void navigate(cancelPath)
          }}
        >
          {t('admin.common.cancel')}
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {t('admin.common.save')}
        </Button>
      </div>
    </form>
  )
}

/** Add (`/new`, no id) and edit (`/:id/edit`) screen of one lookup value. */
const LookupValueFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: lookupValue,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetLookupValueQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !lookupValue)) {
    body = (
      <div
        role="alert"
        className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
      >
        <p>{getErrorMessage(t, error, `${KEY}.errors.loadRecord`)}</p>
        <Button
          className="mt-3"
          size="sm"
          variant="danger"
          onClick={() => {
            void refetch()
          }}
        >
          {t('admin.common.retry')}
        </Button>
      </div>
    )
  } else {
    // key remounts the form when the record changes, so defaults reload
    body = (
      <LookupValueForm
        key={lookupValue?.id ?? 'new'}
        {...(lookupValue ? { lookupValue } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_MASTER_LOOKUP_VALUES}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.lookupValues')}
      </Link>

      <PageHeader
        title={
          isEdit
            ? (lookupValue?.label ?? t(`${KEY}.singular`))
            : t(`${KEY}.add`)
        }
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default LookupValueFormPage
