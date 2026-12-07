import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { FormInput, FormSelect } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, userDetailPath } from '@project/Routes/paths'
import { useGetCompaniesQuery } from '@project/Store/Api/masterData.api'
import {
  useCreateSystemUserMutation,
  useGetSystemUserQuery,
  useUpdateSystemUserMutation,
} from '@project/Store/Api/systemAdmin.api'
import {
  isCompanyLinkedRole,
  SYSTEM_ROLE_CODES,
  type SystemUser,
  USER_STATUSES,
  type UserValues,
} from '@project/Types/Features/systemAdmin'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const COMPANY_OPTIONS_PAGE_SIZE = 100
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const KEY = 'admin.users'

interface UserFormProps {
  /** Present when editing, absent when adding */
  user?: SystemUser
}

const UserForm: React.FC<UserFormProps> = ({ user }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createSystemUser, { isLoading: isCreating }] =
    useCreateSystemUserMutation()
  const [updateSystemUser, { isLoading: isUpdating }] =
    useUpdateSystemUserMutation()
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
  } = useForm<UserValues>({
    defaultValues: {
      name: user?.name ?? '',
      email: user?.email ?? '',
      role: user?.role ?? ('' as UserValues['role']),
      companyId: user?.companyId ?? '',
      status: user?.status ?? 'ACTIVE',
    },
    mode: 'onTouched',
  })

  const role = useWatch({ control, name: 'role' })

  // Assessor accounts are Assessors master records, so an existing account
  // cannot be switched to or from Assessor
  const roleOptions = SYSTEM_ROLE_CODES.filter(
    (code) => !user || (code === 'ASSESSOR') === (user.role === 'ASSESSOR')
  )
  const needsCompany = isCompanyLinkedRole(role)

  const requiredMessage = (field: keyof UserValues) =>
    t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) })

  const required = (field: keyof UserValues) => ({
    validate: (value: string) => value.trim() !== '' || requiredMessage(field),
  })

  const cancelPath = user
    ? userDetailPath(user.id)
    : AppPaths.ADMIN_SYSTEM_USERS

  const onSubmit = async (values: UserValues) => {
    try {
      const saved = user
        ? await updateSystemUser({ id: user.id, values }).unwrap()
        : await createSystemUser(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(userDetailPath(saved.id), { replace: true })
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
          <FormInput
            label={`${t(`${KEY}.fields.email`)} *`}
            type="email"
            registration={register('email', {
              validate: (value) => {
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
          <FormSelect
            label={`${t(`${KEY}.fields.role`)} *`}
            registration={register('role', required('role'))}
            error={errors.role}
            options={roleOptions.map((code) => ({
              value: code,
              label: t(`roles.${code}`),
            }))}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            {...(user ? { helperText: t(`${KEY}.roleLocked`) } : {})}
            fullWidth
          />
          {needsCompany && (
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
          )}
          <FormSelect
            label={`${t(`${KEY}.fields.status`)} *`}
            registration={register('status', required('status'))}
            error={errors.status}
            options={USER_STATUSES.map((status) => ({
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

/** Add (`/new`, no id) and edit (`/:id/edit`) screen of one user. */
const UserFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: user,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetSystemUserQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !user)) {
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
    body = <UserForm key={user?.id ?? 'new'} {...(user ? { user } : {})} />
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_SYSTEM_USERS}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.userManagement')}
      </Link>

      <PageHeader
        title={isEdit ? (user?.name ?? t(`${KEY}.singular`)) : t(`${KEY}.add`)}
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default UserFormPage
