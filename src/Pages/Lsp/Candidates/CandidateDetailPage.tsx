import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths } from '@project/Routes/paths'
import { useGetCandidateTimelineQuery } from '@project/Store/Api/lsp.api'
import { FORM_TRACK_LABELS, labelOf } from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import { LSP_CANDIDATE_STEP_LABELS } from '@project/Utils/lspLookups'

import CandidateTimeline from './CandidateTimeline'

const KEY = 'lsp.candidates'

const BackLink: React.FC = () => {
  const { t } = useAppTranslation()
  return (
    <Link
      to={AppPaths.LSP_CANDIDATES}
      className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t(`${KEY}.detail.back`)}
    </Link>
  )
}

const CandidateDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error } = useGetCandidateTimelineQuery(id)

  if (isLoading) {
    return (
      <div aria-busy="true">
        <BackLink />
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-64 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div>
        <BackLink />
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          {getErrorMessage(t, error, `${KEY}.errors.loadDetail`)}
        </div>
      </div>
    )
  }

  const { candidate, steps } = data

  return (
    <div>
      <BackLink />

      <PageHeader
        title={`${candidate.fullName} (${candidate.agentCode})`}
        description={t(`${KEY}.detail.description`, {
          scheme: candidate.scheme,
          track: labelOf(t, FORM_TRACK_LABELS, candidate.formTrack),
        })}
        actions={<StatusBadge status={candidate.overallStatus} />}
      />

      <div className="space-y-4">
        <SectionCard title={t(`${KEY}.detail.summary`)}>
          <FieldList
            columns={3}
            items={[
              {
                label: t(`${KEY}.columns.companyName`),
                value: candidate.companyName,
              },
              {
                label: t(`${KEY}.columns.currentStage`),
                value: t(`${KEY}.stageWithNumber`, {
                  step: candidate.currentStep,
                  name: t(LSP_CANDIDATE_STEP_LABELS[candidate.currentStep]),
                }),
              },
              {
                label: t(`${KEY}.columns.schedule`),
                value: candidate.scheduleCode
                  ? `${candidate.scheduleCode}, ${formatDisplayDate(candidate.sessionDate)}`
                  : null,
              },
              {
                label: t(`${KEY}.columns.assessor`),
                value: candidate.assessorName,
              },
              {
                label: t(`${KEY}.columns.updatedAt`),
                value: formatDisplayDateTime(candidate.updatedAt),
              },
            ]}
          />
        </SectionCard>

        <SectionCard title={t(`${KEY}.timeline.title`)}>
          <CandidateTimeline steps={steps} />
        </SectionCard>
      </div>
    </div>
  )
}

export default CandidateDetailPage
