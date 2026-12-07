import { Controller, useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { FormInput, FormRichText } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, emailTemplateDetailPath } from '@project/Routes/paths'
import {
  useCreateEmailTemplateMutation,
  useGetEmailTemplateQuery,
  useUpdateEmailTemplateMutation,
} from '@project/Store/Api/masterData.api'
import {
  type EmailTemplate,
  type EmailTemplateValues,
  TEMPLATE_VARIABLES,
} from '@project/Types/Features/masterData'
import { isHtmlBlank } from '@project/Utils/htmlUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.emailTemplates'

interface EmailTemplateFormProps {
  /** Present when editing, absent when adding */
  template?: EmailTemplate
}

const EmailTemplateForm: React.FC<EmailTemplateFormProps> = ({ template }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [createTemplate, { isLoading: isCreating }] =
    useCreateEmailTemplateMutation()
  const [updateTemplate, { isLoading: isUpdating }] =
    useUpdateEmailTemplateMutation()
  const isSaving = isCreating || isUpdating

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailTemplateValues>({
    defaultValues: {
      code: template?.code ?? '',
      name: template?.name ?? '',
      subject: template?.subject ?? '',
      body: template?.body ?? '',
    },
    mode: 'onTouched',
  })

  const required = (field: keyof EmailTemplateValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const cancelPath = template
    ? emailTemplateDetailPath(template.id)
    : AppPaths.ADMIN_MASTER_EMAIL_TEMPLATES

  const onSubmit = async (values: EmailTemplateValues) => {
    try {
      const saved = template
        ? await updateTemplate({ id: template.id, values }).unwrap()
        : await createTemplate(values).unwrap()
      showSuccessToast(t(`${KEY}.saved`))
      void navigate(emailTemplateDetailPath(saved.id), { replace: true })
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
          <div className="sm:col-span-2 lg:col-span-3">
            <FormInput
              label={`${t(`${KEY}.fields.subject`)} *`}
              registration={register('subject', required('subject'))}
              error={errors.subject}
              fullWidth
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <Controller
              control={control}
              name="body"
              rules={{
                validate: (value) =>
                  !isHtmlBlank(value) ||
                  t(`${KEY}.validation.required`, {
                    field: t(`${KEY}.fields.body`),
                  }),
              }}
              render={({ field, fieldState }) => (
                <FormRichText
                  id="body"
                  label={`${t(`${KEY}.fields.body`)} *`}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={fieldState.error}
                  variables={TEMPLATE_VARIABLES}
                  helperText={t(`${KEY}.bodyHelp`)}
                />
              )}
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

/** Add (`/new`, no id) and edit (`/:id/edit`) screen of one template. */
const EmailTemplateFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: template,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetEmailTemplateQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isEdit && (isError || !template)) {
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
      <EmailTemplateForm
        key={template?.id ?? 'new'}
        {...(template ? { template } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.ADMIN_MASTER_EMAIL_TEMPLATES}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('admin.nav.items.emailTemplates')}
      </Link>

      <PageHeader
        title={
          isEdit ? (template?.name ?? t(`${KEY}.singular`)) : t(`${KEY}.add`)
        }
        description={t(`${KEY}.mode.${isEdit ? 'edit' : 'create'}`)}
      />

      {body}
    </div>
  )
}

export default EmailTemplateFormPage
