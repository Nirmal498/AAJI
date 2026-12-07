import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { FormInput } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, permissionDetailPath } from '@project/Routes/paths'
import {
  useCreatePermissionMutation,
  useGetPermissionQuery,
  useUpdatePermissionMutation,
} from '@project/Store/Api/masterData.api'
import {
  type Permission,
  type PermissionValues,
} from '@project/Types/Features/masterData'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.permissions'

interface PermissionFormProps {
  /** Present when editing, absent when adding */
  permission?: Permission
}

const PermissionForm: React.FC<PermissionFormProps> = ({ permission }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createPermission, { isLoading: isCreating }] =
    useCreatePermissionMutation()
  const [updatePermission, { isLoading: isUpdating }] =
    useUpdatePermissionMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PermissionValues>({
    defaultValues: {
      code: permission?.code ?? '',
      name: permission?.name ?? '',
      module: permission?.module ?? '',
    },
    mode: 'onTouched',
  })

  const required = (field: keyof PermissionValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const cancelPath = permission
    ? permissionDetailPath(permission.id)
    : AppPaths.ADMIN_MASTER_PERMISSIONS

  const onSubmit = async (values: PermissionValues) => {
    try {
      const saved = permission
        ? await updatePermission({ id: permission.id, values }).unwrap()
        : await createPermission(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(permissionDetailPath(saved.id), { replace: true })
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
            label={`${t(`${KEY}.fields.code`)} *`}
            registration={register('code', required('code'))}
            error={errors.code}
            fullWidth
          />
          <FormInput
            label={`${t(`${KEY}.fields.name`)} *`}
            registration={register('name', required('name'))}
            error={errors.name}
            fullWidth
          />
          <FormInput
            label={`${t(`${KEY}.fields.module`)} *`}
            registration={register('module', required('module'))}
            error={errors.module}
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

/** Add (`/new`, no id) and edit (`/:id/edit`) screen of one permission. */
const PermissionFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: permission,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetPermissionQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !permission)) {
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
      <PermissionForm
        key={permission?.id ?? 'new'}
        {...(permission ? { permission } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_MASTER_PERMISSIONS}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.permissions')}
      </Link>

      <PageHeader
        title={
          isEdit ? (permission?.name ?? t(`${KEY}.singular`)) : t(`${KEY}.add`)
        }
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default PermissionFormPage
