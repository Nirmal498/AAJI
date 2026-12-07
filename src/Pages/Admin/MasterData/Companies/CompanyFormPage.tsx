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
import { AppPaths, companyDetailPath } from '@project/Routes/paths'
import {
  useCreateCompanyMutation,
  useGetCompanyQuery,
  useUpdateCompanyMutation,
} from '@project/Store/Api/masterData.api'
import {
  type Company,
  COMPANY_STATUSES,
  type CompanyValues,
} from '@project/Types/Features/masterData'
import { CITY_OPTIONS } from '@project/Utils/adminLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.companies'

interface CompanyFormProps {
  /** Present when editing, absent when adding */
  company?: Company
}

const CompanyForm: React.FC<CompanyFormProps> = ({ company }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createCompany, { isLoading: isCreating }] = useCreateCompanyMutation()
  const [updateCompany, { isLoading: isUpdating }] = useUpdateCompanyMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CompanyValues>({
    defaultValues: {
      name: company?.name ?? '',
      address: company?.address ?? '',
      city: company?.city ?? '',
      status: company?.status ?? 'ACTIVE',
    },
    mode: 'onTouched',
  })

  const required = (field: keyof CompanyValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const cancelPath = company
    ? companyDetailPath(company.id)
    : AppPaths.ADMIN_MASTER_COMPANIES

  const onSubmit = async (values: CompanyValues) => {
    try {
      const saved = company
        ? await updateCompany({ id: company.id, values }).unwrap()
        : await createCompany(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(companyDetailPath(saved.id), { replace: true })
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
            options={COMPANY_STATUSES.map((status) => ({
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

/** Add (`/new`, no id) and edit (`/:id/edit`) screen of one company. */
const CompanyFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: company,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetCompanyQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !company)) {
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
      <CompanyForm
        key={company?.id ?? 'new'}
        {...(company ? { company } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_MASTER_COMPANIES}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.companies')}
      </Link>

      <PageHeader
        title={
          isEdit ? (company?.name ?? t(`${KEY}.singular`)) : t(`${KEY}.add`)
        }
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default CompanyFormPage
