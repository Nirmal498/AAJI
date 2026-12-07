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
import { AppPaths, certificationSchemeDetailPath } from '@project/Routes/paths'
import {
  useCreateCertificationSchemeMutation,
  useGetCertificationSchemeQuery,
  useGetCompetencyLevelsQuery,
  useUpdateCertificationSchemeMutation,
} from '@project/Store/Api/masterData.api'
import {
  CERTIFICATION_SCHEME_STATUSES,
  type CertificationScheme,
  type CertificationSchemeValues,
} from '@project/Types/Features/masterData'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.certificationSchemes'
const LEVEL_OPTIONS_PAGE_SIZE = 100

interface CertificationSchemeFormProps {
  /** Present when editing, absent when adding */
  certificationScheme?: CertificationScheme
}

const CertificationSchemeForm: React.FC<CertificationSchemeFormProps> = ({
  certificationScheme,
}) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createCertificationScheme, { isLoading: isCreating }] =
    useCreateCertificationSchemeMutation()
  const [updateCertificationScheme, { isLoading: isUpdating }] =
    useUpdateCertificationSchemeMutation()
  const isSaving = isCreating || isUpdating
  const { data: levels } = useGetCompetencyLevelsQuery({
    page: 1,
    pageSize: LEVEL_OPTIONS_PAGE_SIZE,
    sort: 'name:asc',
  })
  // Only active levels can be picked. The scheme's current level stays listed.
  const levelOptions = (levels?.data ?? [])
    .filter(
      (level) =>
        level.status === 'ACTIVE' ||
        level.id === certificationScheme?.competencyLevelId
    )
    .map((level) => ({ value: level.id, label: level.name }))

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CertificationSchemeValues>({
    defaultValues: {
      name: certificationScheme?.name ?? '',
      competencyLevelId: certificationScheme?.competencyLevelId ?? '',
      status: certificationScheme?.status ?? 'ACTIVE',
    },
    mode: 'onTouched',
  })

  const required = (field: keyof CertificationSchemeValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const cancelPath = certificationScheme
    ? certificationSchemeDetailPath(certificationScheme.id)
    : AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEMES

  const onSubmit = async (values: CertificationSchemeValues) => {
    try {
      const saved = certificationScheme
        ? await updateCertificationScheme({
            id: certificationScheme.id,
            values,
          }).unwrap()
        : await createCertificationScheme(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(certificationSchemeDetailPath(saved.id), { replace: true })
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
          <FormSelect
            label={`${t(`${KEY}.fields.competencyLevelId`)} *`}
            registration={register(
              'competencyLevelId',
              required('competencyLevelId')
            )}
            error={errors.competencyLevelId}
            options={levelOptions}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            fullWidth
          />
          <FormSelect
            label={`${t(`${KEY}.fields.status`)} *`}
            registration={register('status', required('status'))}
            error={errors.status}
            options={CERTIFICATION_SCHEME_STATUSES.map((status) => ({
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

/** Add (`/new`, no id) and edit (`/:id/edit`) screen of one assessment center. */
const CertificationSchemeFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: certificationScheme,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetCertificationSchemeQuery(id ?? '', { skip: !isEdit })
  // Same arguments as the form's own query, so the form mounts with the level
  // options already loaded and the select can show the saved level.
  const { isLoading: isLoadingLevels } = useGetCompetencyLevelsQuery({
    page: 1,
    pageSize: LEVEL_OPTIONS_PAGE_SIZE,
    sort: 'name:asc',
  })

  let body: React.ReactNode
  if ((isEdit && isLoading) || isLoadingLevels) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !certificationScheme)) {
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
      <CertificationSchemeForm
        key={certificationScheme?.id ?? 'new'}
        {...(certificationScheme ? { certificationScheme } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEMES}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.certificationSchemes')}
      </Link>

      <PageHeader
        title={
          isEdit
            ? (certificationScheme?.name ?? t(`${KEY}.singular`))
            : t(`${KEY}.add`)
        }
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default CertificationSchemeFormPage
