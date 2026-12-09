import { useState } from 'react'

import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths } from '@project/Routes/paths'
import {
  useDecideAplVerificationMutation,
  useGetAplVerificationQuery,
} from '@project/Store/Api/lsp.api'
import type {
  LspAplChecklistResult,
  LspAplFormCode,
  LspAplVerificationDetail,
  LspAplVerificationNote,
} from '@project/Types/Features/lsp'
import { FORM_TRACK_LABELS, labelOf } from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import AplChecklistPanel from './AplChecklistPanel'
import AplDecisionPanel, { type DecisionValues } from './AplDecisionPanel'
import AplDocumentList, { type DocumentReview } from './AplDocumentList'
import AplFormViewer from './AplFormViewer'
import AplHistoryTable from './AplHistoryTable'
import { canDecideApl } from './aplRules'

const KEY = 'lsp.aplVerifications'

type TabKey = 'review' | 'history'
const TABS: TabKey[] = ['review', 'history']

const BackLink: React.FC = () => {
  const { t } = useAppTranslation()
  return (
    <Link
      to={AppPaths.LSP_APL_VERIFICATIONS}
      className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t(`${KEY}.detail.back`)}
    </Link>
  )
}

interface WorkspaceProps {
  detail: LspAplVerificationDetail
}

/**
 * Review workspace. Local state starts from the stored review and goes to the
 * API with the decision.
 */
const ReviewWorkspace: React.FC<WorkspaceProps> = ({ detail }) => {
  const { t } = useAppTranslation()
  const [decide, { isLoading: isDeciding }] = useDecideAplVerificationMutation()

  const [tab, setTab] = useState<TabKey>('review')
  const [checklist, setChecklist] = useState<LspAplChecklistResult[]>(
    detail.checklist
  )
  const [documents, setDocuments] = useState<DocumentReview[]>(
    detail.documents.map(({ id, state, comment }) => ({ id, state, comment }))
  )
  const [notes, setNotes] = useState<LspAplVerificationNote[]>(detail.notes)

  const editable = canDecideApl(detail.verificationStatus)
  const { agent } = detail

  const sections = detail.forms.flatMap((form) => {
    const latest = form.versions[form.versions.length - 1]
    return (latest?.sections ?? []).map((section) => ({
      id: section.id,
      label: `${form.code} - ${section.title}`,
    }))
  })

  const handleDecision = async (values: DecisionValues) => {
    try {
      await decide({
        id: detail.id,
        ...values,
        checklist,
        documents,
        notes,
      }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.${values.decision}`, { no: detail.submissionNo })
      )
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.decide`))
    }
  }

  return (
    <div>
      <BackLink />

      <PageHeader
        title={`${detail.submissionNo} - ${agent.fullName}`}
        description={t(`${KEY}.detail.description`, {
          scheme: detail.scheme,
          track: labelOf(t, FORM_TRACK_LABELS, detail.formTrack),
        })}
        actions={<StatusBadge status={detail.verificationStatus} />}
      />

      <div
        role="tablist"
        aria-label={t(`${KEY}.detail.tabs.label`)}
        className="mb-4 flex gap-1 overflow-x-auto border-b border-gray-200"
      >
        {TABS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`apl-tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`apl-panel-${key}`}
            onClick={() => {
              setTab(key)
            }}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
              tab === key
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {t(`${KEY}.detail.tabs.${key}`)}
          </button>
        ))}
      </div>

      {tab === 'history' && (
        <div
          role="tabpanel"
          id="apl-panel-history"
          aria-labelledby="apl-tab-history"
        >
          <SectionCard title={t(`${KEY}.history.title`)}>
            <AplHistoryTable id={detail.id} />
          </SectionCard>
        </div>
      )}

      {tab === 'review' && (
        <div
          role="tabpanel"
          id="apl-panel-review"
          aria-labelledby="apl-tab-review"
          className="grid grid-cols-1 gap-4 lg:grid-cols-5"
        >
          <div className="space-y-4 lg:col-span-3">
            <SectionCard title={t(`${KEY}.detail.agentSummary`)}>
              <FieldList
                columns={3}
                items={[
                  {
                    label: t(`${KEY}.columns.fullName`),
                    value: agent.fullName,
                  },
                  {
                    label: t(`${KEY}.columns.agentCode`),
                    value: agent.agentCode,
                  },
                  {
                    label: t(`${KEY}.detail.nik`),
                    value: (
                      <span className="font-mono text-xs">{agent.nik}</span>
                    ),
                  },
                  {
                    label: t(`${KEY}.columns.companyName`),
                    value: agent.companyName,
                  },
                  { label: t(`${KEY}.columns.scheme`), value: detail.scheme },
                  {
                    label: t(`${KEY}.columns.formTrack`),
                    value: labelOf(t, FORM_TRACK_LABELS, detail.formTrack),
                  },
                  {
                    label: t(`${KEY}.detail.classification`),
                    value: t(`${KEY}.classification.${agent.classification}`),
                  },
                  {
                    label: t(`${KEY}.columns.schedule`),
                    value: detail.scheduleCode,
                  },
                  {
                    label: t(`${KEY}.detail.session`),
                    value: `${detail.sessionName}, ${formatDisplayDate(detail.sessionDate)}`,
                  },
                  {
                    label: t(`${KEY}.columns.submittedAt`),
                    value: formatDisplayDateTime(detail.submittedAt),
                  },
                ]}
              />
            </SectionCard>

            <SectionCard title={t(`${KEY}.detail.forms`)}>
              <AplFormViewer
                forms={detail.forms}
                notes={notes}
                canComment={editable}
                onAddNote={(formCode: LspAplFormCode, sectionId, text) => {
                  setNotes((prev) => [
                    ...prev,
                    {
                      id: `note-${String(Date.now())}-${String(prev.length)}`,
                      formCode,
                      sectionId,
                      text,
                    },
                  ])
                }}
                onRemoveNote={(id) => {
                  setNotes((prev) => prev.filter((note) => note.id !== id))
                }}
              />
            </SectionCard>

            <SectionCard title={t(`${KEY}.documents.title`)}>
              <AplDocumentList
                documents={detail.documents}
                review={documents}
                editable={editable}
                onChange={(id, patch) => {
                  setDocuments((prev) =>
                    prev.map((item) =>
                      item.id === id ? { ...item, ...patch } : item
                    )
                  )
                }}
              />
            </SectionCard>
          </div>

          <div className="space-y-4 lg:col-span-2">
            <SectionCard title={t(`${KEY}.checklist.title`)}>
              <AplChecklistPanel
                checklist={checklist}
                editable={editable}
                onChange={(key, patch) => {
                  setChecklist((prev) =>
                    prev.map((item) =>
                      item.key === key ? { ...item, ...patch } : item
                    )
                  )
                }}
              />
            </SectionCard>

            <SectionCard title={t(`${KEY}.decision.title`)}>
              <AplDecisionPanel
                checklist={checklist}
                sections={sections}
                outcome={detail.outcome}
                locked={!editable && detail.outcome === null}
                isSubmitting={isDeciding}
                onSubmit={(values) => {
                  void handleDecision(values)
                }}
              />
            </SectionCard>
          </div>
        </div>
      )}
    </div>
  )
}

const AplVerificationDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error } = useGetAplVerificationQuery(id)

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

  // Keyed by id: the review state starts fresh for each submission
  return <ReviewWorkspace key={data.id} detail={data} />
}

export default AplVerificationDetailPage
