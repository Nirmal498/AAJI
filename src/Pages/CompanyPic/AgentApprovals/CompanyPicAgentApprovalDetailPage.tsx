import { useState } from 'react'

import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, FileImage, Undo2, X } from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import HistoryTable from '@project/Pages/Admin/AgentApprovals/HistoryTable'
import { AppPaths } from '@project/Routes/paths'
import {
  useDecideCompanyPicAgentApprovalMutation,
  useGetCompanyPicAgentApprovalHistoryQuery,
  useGetCompanyPicAgentApprovalQuery,
} from '@project/Store/Api/companyPic.api'
import type { UploadedDocument } from '@project/Types/Features/admin'
import {
  CLASSIFICATION_LABELS,
  EDUCATION_LABELS,
  FORM_TRACK_LABELS,
  GENDER_LABELS,
  labelOf,
  MARITAL_STATUS_LABELS,
  POSITION_LABELS,
  PRODUCT_TYPE_LABELS,
  RELIGION_LABELS,
} from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import DecisionDialog, { type DecisionPayload } from './DecisionDialog'

const KEY = 'companyPic.agentApprovals'
/** Field labels and section titles are shared with the Admin module. */
const F = 'admin.agentApprovals.detail'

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
    { comment, scheme, formTrack }: DecisionPayload
  ) => {
    try {
      await decide({
        id: detail.id,
        decision: value,
        comment,
        ...(scheme ? { scheme } : {}),
        ...(formTrack ? { formTrack } : {}),
      }).unwrap()
      showSuccessToast(
        t(`${KEY}.decision${value}.success`, { name: detail.fullName })
      )
      setDecision(null)
    } catch (err) {
      showErrorToast(
        getErrorMessage(t, err, `companyPic.errors.decision${value}error`)
      )
    }
  }

  const { picApproval, adminApproval } = detail
  /** The PIC decides once; after that the registration is view-only. */
  const canDecide = picApproval.status === 'PENDING'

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
            <span>{t(`${F}.pic`)}</span>
            <StatusBadge status={picApproval.status} />
            <span>{t(`${F}.aaji`)}</span>
            <StatusBadge status={adminApproval.status} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <DecisionButtons
            onDecide={setDecision}
            disabled={!canDecide || isDeciding}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          {/* 2. Identity */}
          <SectionCard title={t(`${F}.sections.identity`)}>
            <FieldList
              items={[
                {
                  label: t(`${F}.fields.sequenceNumber`),
                  value: `#${String(detail.sequenceNumber)}`,
                },
                { label: t(`${F}.fields.fullName`), value: detail.fullName },
                { label: t(`${F}.fields.nik`), value: detail.nik },
                {
                  label: t(`${F}.fields.placeOfBirth`),
                  value: detail.placeOfBirth,
                },
                {
                  label: t(`${F}.fields.birthDate`),
                  value: formatDisplayDate(detail.birthDate),
                },
                {
                  label: t(`${F}.fields.gender`),
                  value: labelOf(t, GENDER_LABELS, detail.gender),
                },
                {
                  label: t(`${F}.fields.maritalStatus`),
                  value: labelOf(
                    t,
                    MARITAL_STATUS_LABELS,
                    detail.maritalStatus
                  ),
                },
                {
                  label: t(`${F}.fields.religion`),
                  value: labelOf(t, RELIGION_LABELS, detail.religion),
                },
                {
                  label: t(`${F}.fields.educationLevel`),
                  value: labelOf(t, EDUCATION_LABELS, detail.educationLevel),
                },
              ]}
            />
          </SectionCard>

          {/* 3. Employment */}
          <SectionCard title={t(`${F}.sections.employment`)}>
            <FieldList
              items={[
                { label: t(`${F}.fields.agentCode`), value: detail.agentCode },
                {
                  label: t(`${F}.fields.officeCity`),
                  value: detail.officeCity,
                },
                {
                  label: t(`${F}.fields.position`),
                  value: labelOf(t, POSITION_LABELS, detail.position),
                },
                {
                  label: t(`${F}.fields.directSupervisorName`),
                  value: detail.directSupervisorName,
                },
                {
                  label: t(`${F}.fields.companyJoiningDate`),
                  value: formatDisplayDate(detail.companyJoiningDate),
                },
                {
                  label: t(`${F}.fields.industryEntryDate`),
                  value: formatDisplayDate(detail.industryEntryDate),
                },
                {
                  label: t(`${F}.fields.productType`),
                  value: labelOf(t, PRODUCT_TYPE_LABELS, detail.productType),
                },
              ]}
            />
          </SectionCard>

          {/* 4. Contact */}
          <SectionCard title={t(`${F}.sections.contact`)}>
            <FieldList
              items={[
                {
                  label: t(`${F}.fields.phoneNumber`),
                  value: detail.phoneNumber,
                },
                { label: t(`${F}.fields.email`), value: detail.email },
              ]}
            />
          </SectionCard>

          {/* 5. Address per KTP */}
          <SectionCard title={t(`${F}.sections.ktpAddress`)}>
            <FieldList
              items={[
                { label: t(`${F}.fields.rt`), value: detail.ktpRt },
                { label: t(`${F}.fields.rw`), value: detail.ktpRw },
                {
                  label: t(`${F}.fields.district`),
                  value: detail.ktpDistrict,
                },
                {
                  label: t(`${F}.fields.village`),
                  value: detail.ktpVillage,
                },
                {
                  label: t(`${F}.fields.cityRegency`),
                  value: detail.ktpCity,
                },
                {
                  label: t(`${F}.fields.province`),
                  value: detail.ktpProvince,
                },
              ]}
            />
          </SectionCard>

          {/* 6. Current address */}
          <SectionCard title={t(`${F}.sections.currentAddress`)}>
            <FieldList
              items={[
                {
                  label: t(`${F}.fields.residentialAddress`),
                  value: detail.residentialAddress,
                  wide: true,
                },
                {
                  label: t(`${F}.fields.residenceCity`),
                  value: detail.residenceCity,
                },
                {
                  label: t(`${F}.fields.currentAddress`),
                  value: detail.currentAddress,
                  wide: true,
                },
                { label: t(`${F}.fields.rt`), value: detail.currentRt },
                { label: t(`${F}.fields.rw`), value: detail.currentRw },
                {
                  label: t(`${F}.fields.district`),
                  value: detail.currentDistrict,
                },
                {
                  label: t(`${F}.fields.village`),
                  value: detail.currentVillage,
                },
                { label: t(`${F}.fields.city`), value: detail.currentCity },
                {
                  label: t(`${F}.fields.province`),
                  value: detail.currentProvince,
                },
              ]}
            />
          </SectionCard>

          {/* 7. Classification */}
          <SectionCard title={t(`${F}.sections.classification`)}>
            <FieldList
              items={[
                {
                  label: t(`${F}.fields.classification`),
                  value: labelOf(
                    t,
                    CLASSIFICATION_LABELS,
                    detail.classification
                  ),
                },
                {
                  label: t(`${F}.fields.formTrack`),
                  value: labelOf(t, FORM_TRACK_LABELS, detail.formTrack),
                },
                {
                  label: t(`${F}.fields.classificationBasis`),
                  value: detail.classificationBasis,
                  wide: true,
                },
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
        </div>

        <div className="space-y-4">
          {/* 8. Company PIC approval (this user's decision) */}
          <SectionCard title={t(`${F}.sections.picApproval`)}>
            <div className="mb-3">
              <StatusBadge status={picApproval.status} />
            </div>
            <FieldList
              items={[
                {
                  label: t(`${F}.fields.decidedBy`),
                  value: picApproval.decidedBy,
                },
                {
                  label: t(`${F}.fields.decidedAt`),
                  value: formatDisplayDateTime(picApproval.decidedAt),
                },
                {
                  label: t(`${F}.fields.comment`),
                  value: picApproval.comment,
                  wide: true,
                },
                {
                  label: t(`${F}.fields.assignedScheme`),
                  value: detail.scheme,
                },
                {
                  label: t(`${F}.fields.uniqueCode`),
                  value: detail.uniqueCode,
                },
              ]}
            />
            <div className="mt-4 border-t border-gray-100 pt-4">
              {/* <div className="flex flex-wrap gap-2">
                <DecisionButtons
                  onDecide={setDecision}
                  disabled={!canDecide || isDeciding}
                />
              </div> */}
              <p className="mt-3 text-sm text-gray-600">
                {canDecide
                  ? t(`${KEY}.detail.decisionHelp`)
                  : t(`${KEY}.detail.noteDecided`)}
              </p>
            </div>
          </SectionCard>

          {/* 9. AAJI Admin decision (read-only for the PIC) */}
          <SectionCard title={t(`${F}.sections.adminDecision`)}>
            <div className="mb-3">
              <StatusBadge status={adminApproval.status} />
            </div>
            <FieldList
              items={[
                {
                  label: t(`${F}.fields.decidedBy`),
                  value: adminApproval.decidedBy,
                },
                {
                  label: t(`${F}.fields.decidedAt`),
                  value: formatDisplayDateTime(adminApproval.decidedAt),
                },
                {
                  label: t(`${F}.fields.comment`),
                  value: adminApproval.comment,
                  wide: true,
                },
              ]}
            />
            <p className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-600">
              {picApproval.status !== 'APPROVED'
                ? t(`${KEY}.detail.adminAwaitingPic`)
                : adminApproval.status === 'PENDING'
                  ? t(`${KEY}.detail.adminPending`)
                  : t(`${KEY}.detail.adminRecorded`)}
            </p>
          </SectionCard>
        </div>
      </div>

      {/* 10. Approval history */}
      <SectionCard title={t(`${F}.sections.history`)} className="mt-4">
        {history ? (
          <HistoryTable items={history} />
        ) : (
          <div className="h-16 animate-pulse rounded bg-gray-100" />
        )}
      </SectionCard>

      {/* Dialogs */}
      {decision && (
        <DecisionDialog
          isOpen
          onClose={() => {
            setDecision(null)
          }}
          candidate={{ ...detail, picApproval: detail.picApproval }}
          initialFormTrack={detail.formTrack}
          decision={decision}
          onSubmit={(payload) => {
            void handleConfirm(decision, payload)
          }}
          isLoading={isDeciding}
        />
      )}
    </div>
  )
}

export default CompanyPicAgentApprovalDetailPage
