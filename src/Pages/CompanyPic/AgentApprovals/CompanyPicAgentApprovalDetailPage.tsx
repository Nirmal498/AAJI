import { useState } from 'react'

import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, FileImage, Undo2, X } from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths } from '@project/Routes/paths'
import {
  useDecideCompanyPicAgentApprovalMutation,
  useGetCompanyPicAgentApprovalHistoryQuery,
  useGetCompanyPicAgentApprovalQuery,
} from '@project/Store/Api/companyPic.api'
import type { UploadedDocument } from '@project/Types/Features/admin'
import {
  CLASSIFICATION_LABELS,
  FORM_TRACK_LABELS,
  labelOf,
  POSITION_LABELS,
  PRODUCT_TYPE_LABELS,
  SCHEME_LABELS,
} from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import DecisionDialog from './DecisionDialog'
import HistoryDialog from './HistoryDialog'

const KEY = 'companyPic.agentApprovals'

// ─── Small pieces ─────────────────────────────────────────────────────────────

const DocumentCard: React.FC<{ title: string; doc: UploadedDocument }> = ({
  title,
  doc,
}) => {
  const { t } = useAppTranslation()
  return (
    <figure className="rounded-lg border border-gray-200 p-3">
      <div className="flex h-28 items-center justify-center rounded bg-gray-100 text-gray-400">
        {doc.thumbnailUrl ? (
          <img
            src={doc.thumbnailUrl}
            alt={title}
            className="h-full w-full rounded object-cover"
          />
        ) : (
          <FileImage
            className="h-8 w-8"
            aria-label={t(`${KEY}.detail.documents.placeholder`, { title })}
          />
        )}
      </div>
      <figcaption className="mt-2">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-xs break-all text-gray-600">{doc.fileName}</p>
        <p className="text-xs text-gray-500">
          {t(`${KEY}.detail.documents.uploaded`, {
            date: formatDisplayDate(doc.uploadedAt),
          })}
        </p>
      </figcaption>
    </figure>
  )
}

const DecisionButtons: React.FC<{
  onDecide: (decision: 'APPROVED' | 'REJECTED' | 'RETURNED') => void
  disabled?: boolean
}> = ({ onDecide, disabled = false }) => {
  const { t } = useAppTranslation()
  return (
    <>
      <Button
        variant="success"
        size="sm"
        disabled={disabled}
        onClick={() => {
          onDecide('APPROVED')
        }}
      >
        <Check className="mr-1.5 h-4 w-4" aria-hidden="true" />
        {t(`${KEY}.dialog.APPROVED.confirm`)}
      </Button>
      <Button
        variant="danger"
        size="sm"
        disabled={disabled}
        onClick={() => {
          onDecide('REJECTED')
        }}
      >
        <X className="mr-1.5 h-4 w-4" aria-hidden="true" />
        {t(`${KEY}.dialog.REJECTED.confirm`)}
      </Button>
      <Button
        variant="warning"
        size="sm"
        disabled={disabled}
        onClick={() => {
          onDecide('RETURNED')
        }}
      >
        <Undo2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
        {t(`${KEY}.dialog.RETURNED.confirm`)}
      </Button>
    </>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const CompanyPicAgentApprovalDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()

  const {
    data: detail,
    isLoading,
    isError,
    error,
  } = useGetCompanyPicAgentApprovalQuery(id)
  const { data: history } = useGetCompanyPicAgentApprovalHistoryQuery(id)
  const [decide, { isLoading: isDeciding }] =
    useDecideCompanyPicAgentApprovalMutation()
  const [decision, setDecision] = useState<
    'APPROVED' | 'REJECTED' | 'RETURNED' | null
  >(null)
  const [historyOpen, setHistoryOpen] = useState(false)

  const backLink = (
    <Link
      to={AppPaths.COMPANY_PIC_AGENT_APPROVALS}
      className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t(`${KEY}.detail.back`)}
    </Link>
  )

  if (isLoading) {
    return (
      <div aria-busy="true">
        {backLink}
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-64 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    )
  }

  if (isError || !detail) {
    return (
      <div>
        {backLink}
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          {getErrorMessage(t, error, 'companyPic.errors.loadDetail')}
        </div>
      </div>
    )
  }

  const handleConfirm = async (
    value: 'APPROVED' | 'REJECTED' | 'RETURNED',
    comment: string
  ) => {
    try {
      await decide({ id: detail.id, decision: value, comment }).unwrap()
      showSuccessToast(
        t(`${KEY}.decision${value}.success`, { name: detail.fullName })
      )
      setDecision(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.decision${value}.error`))
    }
  }

  const { picApproval } = detail
  const canApprove = picApproval.status === 'PENDING'

  return (
    <div>
      {backLink}

      {/* 1. Header */}
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {detail.fullName}
          </h1>
          <p className="mt-0.5 text-sm text-gray-600">
            {detail.agentCode} · {t(`${KEY}.detail.nik`)}: {detail.nik}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600">
            <span>{t(`${KEY}.detail.status`)}</span>
            <StatusBadge status={picApproval.status} />
            {picApproval.decidedAt && (
              <span className="text-gray-500">
                {t(`${KEY}.detail.decidedAt`, {
                  date: formatDisplayDateTime(picApproval.decidedAt),
                })}
              </span>
            )}
          </div>
        </div>
        {canApprove && (
          <div className="flex flex-wrap gap-2">
            <DecisionButtons onDecide={setDecision} disabled={isDeciding} />
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {/* 2. Personal Information */}
          <SectionCard title={t(`${KEY}.detail.sections.personal`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.table.sequenceNumber`),
                  value: `#${detail.sequenceNumber}`,
                },
                {
                  label: t(`${KEY}.table.fullName`),
                  value: detail.fullName,
                },
                { label: t(`${KEY}.table.nik`), value: detail.nik },
                { label: t(`${KEY}.detail.email`), value: detail.email },
                { label: t(`${KEY}.detail.phone`), value: detail.phoneNumber },
                {
                  label: t(`${KEY}.detail.submittedAt`),
                  value: formatDisplayDateTime(detail.submittedAt),
                },
              ]}
            />
          </SectionCard>

          {/* 3. Agent Information */}
          <SectionCard title={t(`${KEY}.detail.sections.agent`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.table.agentCode`),
                  value: detail.agentCode,
                },
                {
                  label: t(`${KEY}.table.position`),
                  value: labelOf(t, POSITION_LABELS, detail.position),
                },
                {
                  label: t(`${KEY}.detail.productType`),
                  value: labelOf(t, PRODUCT_TYPE_LABELS, detail.productType),
                },
                {
                  label: t(`${KEY}.detail.classification`),
                  value: labelOf(
                    t,
                    CLASSIFICATION_LABELS,
                    detail.classification
                  ),
                },
                {
                  label: t(`${KEY}.detail.classificationBasis`),
                  value: detail.classificationBasis,
                },
                {
                  label: t(`${KEY}.detail.formTrack`),
                  value: labelOf(t, FORM_TRACK_LABELS, detail.formTrack),
                },
                ...(detail.scheme
                  ? [
                      {
                        label: t(`${KEY}.detail.scheme`),
                        value: labelOf(t, SCHEME_LABELS, detail.scheme),
                      },
                    ]
                  : []),
                ...(detail.uniqueCode
                  ? [
                      {
                        label: t(`${KEY}.detail.uniqueCode`),
                        value: detail.uniqueCode,
                      },
                    ]
                  : []),
              ]}
            />
          </SectionCard>

          {/* 4. Supporting Documents */}
          <SectionCard title={t(`${KEY}.detail.sections.documents`)}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <DocumentCard
                title={t(`${KEY}.detail.documents.idDocument`)}
                doc={detail.idDocument}
              />
              <DocumentCard
                title={t(`${KEY}.detail.documents.selfie`)}
                doc={detail.selfie}
              />
              <DocumentCard
                title={t(`${KEY}.detail.documents.signature`)}
                doc={detail.signature}
              />
            </div>
          </SectionCard>

          {/* 5. Quick Reference */}
          <SectionCard title={t(`${KEY}.detail.sections.recentActivity`)}>
            {history && history.length > 0 ? (
              <div className="space-y-2">
                {history.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between border-l-2 border-primary-300 bg-gray-50 px-3 py-2 text-sm"
                  >
                    <div>
                      <p className="font-medium text-gray-900 capitalize">
                        {item.action.toLowerCase().replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-gray-600">
                        {item.performedBy}
                      </p>
                    </div>
                    <time className="text-xs text-gray-500 whitespace-nowrap">
                      {formatDisplayDateTime(item.date)}
                    </time>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">
                {t(`${KEY}.detail.noHistory`)}
              </p>
            )}
          </SectionCard>
        </div>

        {/* 7. Right Sidebar - Decision Section */}
        <aside className="space-y-4">
          <SectionCard title={t(`${KEY}.detail.sections.decision`)}>
            {picApproval.status === 'PENDING' ? (
              <div className="space-y-3">
                <p className="text-sm text-gray-600">
                  {t(`${KEY}.detail.decisionHelp`)}
                </p>
                <div className="flex flex-col gap-2">
                  <DecisionButtons
                    onDecide={setDecision}
                    disabled={isDeciding}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-md bg-gray-50 p-3">
                  <p className="text-xs font-medium text-gray-600">
                    {t(`${KEY}.detail.decidedStatus`)}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-gray-900">
                    {t(`admin.lookups.approvalStatus.${picApproval.status}`)}
                  </p>
                </div>
                {picApproval.decidedBy && (
                  <div className="rounded-md bg-gray-50 p-3">
                    <p className="text-xs font-medium text-gray-600">
                      {t(`${KEY}.detail.decidedBy`)}
                    </p>
                    <p className="mt-1 text-sm text-gray-900">
                      {picApproval.decidedBy}
                    </p>
                    {picApproval.decidedAt && (
                      <p className="mt-1 text-xs text-gray-600">
                        {formatDisplayDateTime(picApproval.decidedAt)}
                      </p>
                    )}
                  </div>
                )}
                {picApproval.comment && (
                  <div className="rounded-md bg-blue-50 p-3">
                    <p className="text-xs font-medium text-blue-900">
                      {t(`${KEY}.detail.remark`)}
                    </p>
                    <p className="mt-1 text-sm text-blue-900">
                      {picApproval.comment}
                    </p>
                  </div>
                )}
              </div>
            )}
          </SectionCard>

          {/* View full history button */}
          {history && history.length > 0 && (
            <Button
              fullWidth
              variant="ghost"
              size="sm"
              onClick={() => {
                setHistoryOpen(true)
              }}
            >
              {t(`${KEY}.detail.viewFullHistory`)}
            </Button>
          )}
        </aside>
      </div>

      {/* Dialogs */}
      {decision && detail && (
        <DecisionDialog
          isOpen={decision !== null}
          onClose={() => {
            setDecision(null)
          }}
          candidate={{ ...detail, picApproval: detail.picApproval }}
          decision={decision}
          onSubmit={(comment) => handleConfirm(decision, comment)}
          isLoading={isDeciding}
        />
      )}

      {historyOpen && detail && (
        <HistoryDialog
          isOpen={historyOpen}
          onClose={() => {
            setHistoryOpen(false)
          }}
          candidate={{ ...detail, picApproval: detail.picApproval }}
        />
      )}
    </div>
  )
}

export default CompanyPicAgentApprovalDetailPage
