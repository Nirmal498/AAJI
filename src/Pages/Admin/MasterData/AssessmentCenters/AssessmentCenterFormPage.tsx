import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import {
  FormCombobox,
  FormInput,
  FormSelect,
  FormTextarea,
} from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, assessmentCenterDetailPath } from '@project/Routes/paths'
import {
  useCreateAssessmentCenterMutation,
  useGetAssessmentCenterQuery,
  useUpdateAssessmentCenterMutation,
} from '@project/Store/Api/masterData.api'
import {
  ASSESSMENT_CENTER_STATUSES,
  type AssessmentCenter,
  type AssessmentCenterValues,
} from '@project/Types/Features/masterData'
import { CITY_OPTIONS } from '@project/Utils/adminLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.assessmentCenters'

interface AssessmentCenterFormProps {
  /** Present when editing, absent when adding */
  assessmentCenter?: AssessmentCenter
}

const AssessmentCenterForm: React.FC<AssessmentCenterFormProps> = ({
  assessmentCenter,
}) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createAssessmentCenter, { isLoading: isCreating }] =
    useCreateAssessmentCenterMutation()
  const [updateAssessmentCenter, { isLoading: isUpdating }] =
    useUpdateAssessmentCenterMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<AssessmentCenterValues>({
    defaultValues: {
      name: assessmentCenter?.name ?? '',
      address: assessmentCenter?.address ?? '',
      city: assessmentCenter?.city ?? '',
      status: assessmentCenter?.status ?? 'ACTIVE',
    },
    mode: 'onTouched',
  })

  const required = (field: keyof AssessmentCenterValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const cancelPath = assessmentCenter
    ? assessmentCenterDetailPath(assessmentCenter.id)
    : AppPaths.ADMIN_MASTER_ASSESSMENT_CENTERS

  const onSubmit = async (values: AssessmentCenterValues) => {
    try {
      const saved = assessmentCenter
        ? await updateAssessmentCenter({
            id: assessmentCenter.id,
            values,
          }).unwrap()
        : await createAssessmentCenter(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(assessmentCenterDetailPath(saved.id), { replace: true })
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
          <FormInput
            label={`${t(`${KEY}.fields.name`)} *`}
            registration={register('name', required('name'))}
            error={errors.name}
            fullWidth
          />
          <FormCombobox
            name="city"
            control={control}
            rules={required('city')}
            label={`${t(`${KEY}.fields.city`)} *`}
            options={CITY_OPTIONS}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            fullWidth
          />
          <FormSelect
            label={`${t(`${KEY}.fields.status`)} *`}
            registration={register('status', required('status'))}
            error={errors.status}
            options={ASSESSMENT_CENTER_STATUSES.map((status) => ({
              value: status,
              label: t(`admin.status.${status}`),
            }))}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            fullWidth
          />
          <div className="sm:col-span-2 lg:col-span-3">
            <FormTextarea
              label={`${t(`${KEY}.fields.address`)} *`}
              registration={register('address', required('address'))}
              error={errors.address}
              fullWidth
            />
          </div>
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

/** Add (`/new`, no id) and edit (`/:id/edit`) screen of one assessment center. */
const AssessmentCenterFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: assessmentCenter,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetAssessmentCenterQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !assessmentCenter)) {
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
      <AssessmentCenterForm
        key={assessmentCenter?.id ?? 'new'}
        {...(assessmentCenter ? { assessmentCenter } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_MASTER_ASSESSMENT_CENTERS}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.assessmentCenters')}
      </Link>

      <PageHeader
        title={
          isEdit
            ? (assessmentCenter?.name ?? t(`${KEY}.singular`))
            : t(`${KEY}.add`)
        }
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default AssessmentCenterFormPage
