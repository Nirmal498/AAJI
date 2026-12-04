import { useState } from 'react'

import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, FileImage, Undo2, X } from 'lucide-react'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Select } from '@project/Components/Common/Select'
import {
  useDecideAgentApprovalMutation,
  useGetAgentApprovalHistoryQuery,
  useGetAgentApprovalQuery,
  useUpdatePaymentStatusMutation,
} from '@project/Features/Admin/adminApi'
import {
  canDecide,
  canUpdatePayment,
} from '@project/Features/Admin/AgentApprovals/approvalRules'
import DecisionDialog from '@project/Features/Admin/AgentApprovals/DecisionDialog'
import HistoryTable from '@project/Features/Admin/AgentApprovals/HistoryTable'
import {
  FieldList,
  SectionCard,
} from '@project/Features/Admin/components/SectionCard'
import StatusBadge from '@project/Features/Admin/components/StatusBadge'
import {
  CLASSIFICATION_LABELS,
  EDUCATION_LABELS,
  FORM_TRACK_LABELS,
  GENDER_LABELS,
  labelOf,
  MARITAL_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  POSITION_LABELS,
  PRODUCT_TYPE_LABELS,
  RELIGION_LABELS,
  toOptions,
} from '@project/Features/Admin/lookups'
import { getErrorMessage } from '@project/Features/Admin/mockEngine'
import type {
  AdminDecision,
  AgentApprovalDetail,
  PaymentStatus,
  UploadedDocument,
} from '@project/Features/Admin/types'
import { useAppTranslation } from '@project/i18n'
import { AppPaths } from '@project/Routes/paths'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'admin.agentApprovals'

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
  onDecide: (decision: AdminDecision) => void
}> = ({ onDecide }) => {
  const { t } = useAppTranslation()
  return (
    <>
      <Button
        variant="success"
        size="sm"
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

/** Remounted (via `key`) whenever the saved payment status changes. */
const PaymentControl: React.FC<{ detail: AgentApprovalDetail }> = ({
  detail,
}) => {
  const { t } = useAppTranslation()
  const [value, setValue] = useState<PaymentStatus>(detail.paymentStatus)
  const [updatePayment, { isLoading }] = useUpdatePaymentStatusMutation()
  const enabled = canUpdatePayment(detail)

  const handleSave = async () => {
    try {
      await updatePayment({ id: detail.id, paymentStatus: value }).unwrap()
      showSuccessToast(t(`${KEY}.toast.paymentUpdated`))
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, 'admin.errors.paymentFailed'))
    }
  }

  return (
    <div>
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Select
            label={t(`${KEY}.detail.paymentLabel`)}
            fullWidth
            disabled={!enabled}
            options={toOptions(t, PAYMENT_STATUS_LABELS)}
            value={value}
            onChange={(event) => {
              setValue(event.target.value as PaymentStatus)
            }}
          />
        </div>
        <Button
          size="md"
          isDisabled={!enabled || value === detail.paymentStatus}
          isLoading={isLoading}
          onClick={() => {
            void handleSave()
          }}
        >
          {t('admin.common.update')}
        </Button>
      </div>
      {!enabled && (
        <p className="mt-1 text-xs text-gray-500">
          {t(`${KEY}.detail.paymentHint`)}
        </p>
      )}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const AgentApprovalDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()

  const {
    data: detail,
    isLoading,
    isError,
    error,
  } = useGetAgentApprovalQuery(id)
  const { data: history } = useGetAgentApprovalHistoryQuery(id)
  const [decide, { isLoading: isDeciding }] = useDecideAgentApprovalMutation()
  const [decision, setDecision] = useState<AdminDecision | null>(null)

  const backLink = (
    <Link
      to={AppPaths.ADMIN_AGENT_APPROVALS}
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
          {getErrorMessage(t, error, 'admin.errors.loadDetail')}
        </div>
      </div>
    )
  }

  const handleConfirm = async (value: AdminDecision, comment: string) => {
    try {
      await decide({ id: detail.id, decision: value, comment }).unwrap()
      showSuccessToast(t(`${KEY}.toast.${value}`, { name: detail.fullName }))
      setDecision(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, 'admin.errors.decisionFailed'))
    }
  }

  const { picApproval, adminApproval } = detail
  const decidable = canDecide(detail)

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
            {detail.agentCode} · {detail.companyName}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600">
            <span>{t(`${KEY}.detail.pic`)}</span>
            <StatusBadge status={picApproval.status} />
            <span>{t(`${KEY}.detail.aaji`)}</span>
            <StatusBadge status={adminApproval.status} />
            <span>{t(`${KEY}.detail.payment`)}</span>
            <StatusBadge status={detail.paymentStatus} />
          </div>
        </div>
        {decidable && (
          <div className="flex flex-wrap gap-2">
            <DecisionButtons onDecide={setDecision} />
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {/* 2. Identity */}
          <SectionCard title={t(`${KEY}.detail.sections.identity`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.detail.fields.sequenceNumber`),
                  value: detail.sequenceNumber,
                },
                {
                  label: t(`${KEY}.detail.fields.fullName`),
                  value: detail.fullName,
                },
                { label: t(`${KEY}.detail.fields.nik`), value: detail.nik },
                {
                  label: t(`${KEY}.detail.fields.placeOfBirth`),
                  value: detail.placeOfBirth,
                },
                {
                  label: t(`${KEY}.detail.fields.birthDate`),
                  value: formatDisplayDate(detail.birthDate),
                },
                {
                  label: t(`${KEY}.detail.fields.gender`),
                  value: labelOf(t, GENDER_LABELS, detail.gender),
                },
                {
                  label: t(`${KEY}.detail.fields.maritalStatus`),
                  value: labelOf(
                    t,
                    MARITAL_STATUS_LABELS,
                    detail.maritalStatus
                  ),
                },
                {
                  label: t(`${KEY}.detail.fields.religion`),
                  value: labelOf(t, RELIGION_LABELS, detail.religion),
                },
                {
                  label: t(`${KEY}.detail.fields.educationLevel`),
                  value: labelOf(t, EDUCATION_LABELS, detail.educationLevel),
                },
              ]}
            />
          </SectionCard>

          {/* 3. Employment */}
          <SectionCard title={t(`${KEY}.detail.sections.employment`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.detail.fields.agentCode`),
                  value: detail.agentCode,
                },
                {
                  label: t(`${KEY}.detail.fields.company`),
                  value: detail.companyName,
                },
                {
                  label: t(`${KEY}.detail.fields.officeCity`),
                  value: detail.officeCity,
                },
                {
                  label: t(`${KEY}.detail.fields.position`),
                  value: labelOf(t, POSITION_LABELS, detail.position),
                },
                {
                  label: t(`${KEY}.detail.fields.directSupervisorName`),
                  value: detail.directSupervisorName,
                },
                {
                  label: t(`${KEY}.detail.fields.companyJoiningDate`),
                  value: formatDisplayDate(detail.companyJoiningDate),
                },
                {
                  label: t(`${KEY}.detail.fields.industryEntryDate`),
                  value: formatDisplayDate(detail.industryEntryDate),
                },
                {
                  label: t(`${KEY}.detail.fields.productType`),
                  value: labelOf(t, PRODUCT_TYPE_LABELS, detail.productType),
                },
              ]}
            />
          </SectionCard>

          {/* 4. Contact */}
          <SectionCard title={t(`${KEY}.detail.sections.contact`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.detail.fields.phoneNumber`),
                  value: detail.phoneNumber,
                },
                { label: t(`${KEY}.detail.fields.email`), value: detail.email },
              ]}
            />
          </SectionCard>

          {/* 5. Address per KTP */}
          <SectionCard title={t(`${KEY}.detail.sections.ktpAddress`)}>
            <FieldList
              items={[
                { label: t(`${KEY}.detail.fields.rt`), value: detail.ktpRt },
                { label: t(`${KEY}.detail.fields.rw`), value: detail.ktpRw },
                {
                  label: t(`${KEY}.detail.fields.district`),
                  value: detail.ktpDistrict,
                },
                {
                  label: t(`${KEY}.detail.fields.village`),
                  value: detail.ktpVillage,
                },
                {
                  label: t(`${KEY}.detail.fields.cityRegency`),
                  value: detail.ktpCity,
                },
                {
                  label: t(`${KEY}.detail.fields.province`),
                  value: detail.ktpProvince,
                },
              ]}
            />
          </SectionCard>

          {/* 6. Current address */}
          <SectionCard title={t(`${KEY}.detail.sections.currentAddress`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.detail.fields.residentialAddress`),
                  value: detail.residentialAddress,
                  wide: true,
                },
                {
                  label: t(`${KEY}.detail.fields.residenceCity`),
                  value: detail.residenceCity,
                },
                {
                  label: t(`${KEY}.detail.fields.currentAddress`),
                  value: detail.currentAddress,
                  wide: true,
                },
                {
                  label: t(`${KEY}.detail.fields.rt`),
                  value: detail.currentRt,
                },
                {
                  label: t(`${KEY}.detail.fields.rw`),
                  value: detail.currentRw,
                },
                {
                  label: t(`${KEY}.detail.fields.district`),
                  value: detail.currentDistrict,
                },
                {
                  label: t(`${KEY}.detail.fields.village`),
                  value: detail.currentVillage,
                },
                {
                  label: t(`${KEY}.detail.fields.city`),
                  value: detail.currentCity,
                },
                {
                  label: t(`${KEY}.detail.fields.province`),
                  value: detail.currentProvince,
                },
              ]}
            />
          </SectionCard>

          {/* 7. Documents */}
          <SectionCard title={t(`${KEY}.detail.sections.documents`)}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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

          {/* 8. Classification */}
          <SectionCard title={t(`${KEY}.detail.sections.classification`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.detail.fields.classification`),
                  value: labelOf(
                    t,
                    CLASSIFICATION_LABELS,
                    detail.classification
                  ),
                },
                {
                  label: t(`${KEY}.detail.fields.formTrack`),
                  value: labelOf(t, FORM_TRACK_LABELS, detail.formTrack),
                },
                {
                  label: t(`${KEY}.detail.fields.classificationBasis`),
                  value: detail.classificationBasis,
                  wide: true,
                },
              ]}
            />
          </SectionCard>
        </div>

        <div className="space-y-4">
          {/* 9. Company PIC approval */}
          <SectionCard title={t(`${KEY}.detail.sections.picApproval`)}>
            <div className="mb-3">
              <StatusBadge status={picApproval.status} />
            </div>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.detail.fields.decidedBy`),
                  value: picApproval.decidedBy,
                },
                {
                  label: t(`${KEY}.detail.fields.decidedAt`),
                  value: formatDisplayDateTime(picApproval.decidedAt),
                },
                {
                  label: t(`${KEY}.detail.fields.comment`),
                  value: picApproval.comment,
                  wide: true,
                },
                {
                  label: t(`${KEY}.detail.fields.assignedScheme`),
                  value: detail.scheme,
                },
                {
                  label: t(`${KEY}.detail.fields.uniqueCode`),
                  value: detail.uniqueCode,
                },
              ]}
            />
          </SectionCard>

          {/* 10. AAJI Admin decision */}
          <SectionCard title={t(`${KEY}.detail.sections.adminDecision`)}>
            <div className="mb-3">
              <StatusBadge status={adminApproval.status} />
            </div>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.detail.fields.decidedBy`),
                  value: adminApproval.decidedBy,
                },
                {
                  label: t(`${KEY}.detail.fields.decidedAt`),
                  value: formatDisplayDateTime(adminApproval.decidedAt),
                },
                {
                  label: t(`${KEY}.detail.fields.comment`),
                  value: adminApproval.comment,
                  wide: true,
                },
              ]}
            />

            <div className="mt-4 border-t border-gray-100 pt-4">
              {decidable ? (
                <div className="flex flex-wrap gap-2">
                  <DecisionButtons onDecide={setDecision} />
                </div>
              ) : (
                <p className="text-sm text-gray-600">
                  {picApproval.status !== 'APPROVED'
                    ? t(`${KEY}.detail.noteAwaitingPic`)
                    : adminApproval.status === 'APPROVED'
                      ? t(`${KEY}.detail.noteRecorded`)
                      : t(`${KEY}.detail.noteBlocked`)}
                </p>
              )}
            </div>

            <div className="mt-4 border-t border-gray-100 pt-4">
              <PaymentControl key={detail.paymentStatus} detail={detail} />
            </div>
          </SectionCard>
        </div>
      </div>

      {/* 11. Approval history */}
      <SectionCard title={t(`${KEY}.detail.sections.history`)} className="mt-4">
        {history ? (
          <HistoryTable items={history} />
        ) : (
          <div className="h-16 animate-pulse rounded bg-gray-100" />
        )}
      </SectionCard>

      <DecisionDialog
        decision={decision}
        agentName={detail.fullName}
        isSubmitting={isDeciding}
        onClose={() => {
          setDecision(null)
        }}
        onConfirm={(value, comment) => {
          void handleConfirm(value, comment)
        }}
      />
    </div>
  )
}

export default AgentApprovalDetailPage
