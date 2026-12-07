import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, competencyLevelEditPath } from '@project/Routes/paths'
import { useGetCompetencyLevelQuery } from '@project/Store/Api/masterData.api'

const KEY = 'admin.competencyLevels'

const CompetencyLevelDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const {
    data: competencyLevel,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetCompetencyLevelQuery(id, { skip: !id })

  let body: React.ReactNode
  if (isLoading) {
    body = (
      <div
        className="h-48 animate-pulse rounded-lg bg-gray-100"
        aria-busy="true"
      />
    )
  } else if (isError || !competencyLevel) {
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
      <SectionCard title={t(`${KEY}.details`)}>
        <FieldList
          items={[
            { label: t(`${KEY}.fields.name`), value: competencyLevel.name },
            {
              label: t(`${KEY}.fields.status`),
              value: <StatusBadge status={competencyLevel.status} />,
            },
            {
              label: t(`${KEY}.fields.description`),
              value: competencyLevel.description ? (
                <span className="whitespace-pre-line">
                  {competencyLevel.description}
                </span>
              ) : (
                ''
              ),
              wide: true,
            },
          ]}
        />
      </SectionCard>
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
        title={competencyLevel?.name ?? t(`${KEY}.singular`)}
        description={t(`${KEY}.mode.view`)}
        actions={
          competencyLevel && (
            <Button
              size="sm"
              onClick={() => {
                void navigate(competencyLevelEditPath(competencyLevel.id))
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

export default CompetencyLevelDetailPage
