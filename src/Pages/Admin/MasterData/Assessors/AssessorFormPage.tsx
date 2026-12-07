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
import { AppPaths, assessorDetailPath } from '@project/Routes/paths'
import {
  useCreateAssessorMutation,
  useGetAssessorQuery,
  useGetCompaniesQuery,
  useUpdateAssessorMutation,
} from '@project/Store/Api/masterData.api'
import type {
  Assessor,
  AssessorValues,
} from '@project/Types/Features/masterData'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const COMPANY_OPTIONS_PAGE_SIZE = 100
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const KEY = 'admin.assessors'

interface AssessorFormProps {
  /** Present when editing, absent when adding */
  assessor?: Assessor
}

const AssessorForm: React.FC<AssessorFormProps> = ({ assessor }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createAssessor, { isLoading: isCreating }] =
    useCreateAssessorMutation()
  const [updateAssessor, { isLoading: isUpdating }] =
    useUpdateAssessorMutation()
  const isSaving = isCreating || isUpdating
  const { data: companies } = useGetCompaniesQuery({
    page: 1,
    pageSize: COMPANY_OPTIONS_PAGE_SIZE,
    sort: 'name:asc',
  })

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<AssessorValues>({
    defaultValues: {
      name: assessor?.name ?? '',
      email: assessor?.email ?? '',
      phone: assessor?.phone ?? '',
      companyId: assessor?.companyId ?? '',
    },
    mode: 'onTouched',
  })

  const requiredMessage = (field: keyof AssessorValues) =>
    t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) })

  const required = (field: keyof AssessorValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const cancelPath = assessor
    ? assessorDetailPath(assessor.id)
    : AppPaths.ADMIN_MASTER_ASSESSORS

  const onSubmit = async (values: AssessorValues) => {
    try {
      const saved = assessor
        ? await updateAssessor({ id: assessor.id, values }).unwrap()
        : await createAssessor(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(assessorDetailPath(saved.id), { replace: true })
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
        <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
          <FormInput
            label={`${t(`${KEY}.fields.name`)} *`}
            registration={register('name', required('name'))}
            error={errors.name}
            fullWidth
          />
          <FormInput
            label={`${t(`${KEY}.fields.email`)} *`}
            type="email"
            registration={register('email', {
              validate: (value: string) => {
                if (value.trim() === '') return requiredMessage('email')
                return (
                  EMAIL_PATTERN.test(value.trim()) ||
                  t(`${KEY}.validation.emailInvalid`)
                )
              },
            })}
            error={errors.email}
            fullWidth
          />
          <FormInput
            label={`${t(`${KEY}.fields.phone`)} *`}
            type="tel"
            registration={register('phone', required('phone'))}
            error={errors.phone}
            fullWidth
          />
          <FormSelect
            searchable
            name="companyId"
            control={control}
            rules={required('companyId')}
            label={`${t(`${KEY}.fields.companyId`)} *`}
            options={(companies?.data ?? []).map((company) => ({
              value: company.id,
              label: company.name,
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

/** Add (`/new`, no id) and edit (`/:id/edit`) screen of one assessor. */
const AssessorFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: assessor,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetAssessorQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !assessor)) {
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
      <AssessorForm
        key={assessor?.id ?? 'new'}
        {...(assessor ? { assessor } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_MASTER_ASSESSORS}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.assessors')}
      </Link>

      <PageHeader
        title={
          isEdit ? (assessor?.name ?? t(`${KEY}.singular`)) : t(`${KEY}.add`)
        }
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default AssessorFormPage
