import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import type React from 'react'

import EmailPreview from '@project/Components/Admin/EmailPreview'
import PageHeader from '@project/Components/Admin/PageHeader'
import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, emailTemplateEditPath } from '@project/Routes/paths'
import { useGetEmailTemplateQuery } from '@project/Store/Api/masterData.api'

const KEY = 'admin.emailTemplates'

const EmailTemplateDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const {
    data: template,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetEmailTemplateQuery(id, { skip: !id })

  let body: React.ReactNode
  if (isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isError || !template) {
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
    body = (
      <div className="space-y-4">
        <SectionCard title={t(`${KEY}.details`)}>
          <FieldList
            columns={3}
            items={[
              { label: t(`${KEY}.fields.code`), value: template.code },
              { label: t(`${KEY}.fields.name`), value: template.name },
              {
                label: t(`${KEY}.fields.subject`),
                value: template.subject,
                wide: true,
              },
            ]}
          />
        </SectionCard>
        <SectionCard title={t(`${KEY}.fields.body`)}>
          <EmailPreview title={t(`${KEY}.previewTitle`)} html={template.body} />
        </SectionCard>
      </div>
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
        title={template?.name ?? t(`${KEY}.singular`)}
        description={t(`${KEY}.mode.view`)}
        actions={
          template && (
            <Button
              size="sm"
              onClick={() => {
                void navigate(emailTemplateEditPath(template.id))
              }}
            >
              <Pencil className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {t('admin.common.edit')}
            </Button>
          )
        }
      />

      {body}
    </div>
  )
}

export default EmailTemplateDetailPage
