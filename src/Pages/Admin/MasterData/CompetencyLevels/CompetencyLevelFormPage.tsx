import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { FormInput, FormSelect, FormTextarea } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, competencyLevelDetailPath } from '@project/Routes/paths'
import {
  useCreateCompetencyLevelMutation,
  useGetCompetencyLevelQuery,
  useUpdateCompetencyLevelMutation,
} from '@project/Store/Api/masterData.api'
import {
  COMPETENCY_LEVEL_STATUSES,
  type CompetencyLevel,
  type CompetencyLevelValues,
} from '@project/Types/Features/masterData'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.competencyLevels'

interface CompetencyLevelFormProps {
  /** Present when editing, absent when adding */
  competencyLevel?: CompetencyLevel
}

const CompetencyLevelForm: React.FC<CompetencyLevelFormProps> = ({
  competencyLevel,
}) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createCompetencyLevel, { isLoading: isCreating }] =
    useCreateCompetencyLevelMutation()
  const [updateCompetencyLevel, { isLoading: isUpdating }] =
    useUpdateCompetencyLevelMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompetencyLevelValues>({
    defaultValues: {
      name: competencyLevel?.name ?? '',
      description: competencyLevel?.description ?? '',
      status: competencyLevel?.status ?? 'ACTIVE',
    },
    mode: 'onTouched',
  })

  const required = (field: keyof CompetencyLevelValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const cancelPath = competencyLevel
    ? competencyLevelDetailPath(competencyLevel.id)
    : AppPaths.ADMIN_MASTER_COMPETENCY_LEVELS

  const onSubmit = async (values: CompetencyLevelValues) => {
    try {
      const saved = competencyLevel
        ? await updateCompetencyLevel({
            id: competencyLevel.id,
            values,
          }).unwrap()
        : await createCompetencyLevel(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(competencyLevelDetailPath(saved.id), { replace: true })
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
          <FormSelect
            label={`${t(`${KEY}.fields.status`)} *`}
            registration={register('status', required('status'))}
            error={errors.status}
            options={COMPETENCY_LEVEL_STATUSES.map((status) => ({
              value: status,
              label: t(`admin.status.${status}`),
            }))}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            fullWidth
          />
          <div className="sm:col-span-2">
            <FormTextarea
              label={t(`${KEY}.fields.description`)}
              registration={register('description')}
              error={errors.description}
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
const CompetencyLevelFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: competencyLevel,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetCompetencyLevelQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !competencyLevel)) {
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
      <CompetencyLevelForm
        key={competencyLevel?.id ?? 'new'}
        {...(competencyLevel ? { competencyLevel } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_MASTER_COMPETENCY_LEVELS}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.competencyLevels')}
      </Link>

      <PageHeader
        title={
          isEdit
            ? (competencyLevel?.name ?? t(`${KEY}.singular`))
            : t(`${KEY}.add`)
        }
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default CompetencyLevelFormPage
