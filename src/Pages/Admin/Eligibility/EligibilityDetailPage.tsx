import { useState } from 'react'

import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ExternalLink, Pause, X } from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { agentApprovalDetailPath, AppPaths } from '@project/Routes/paths'
import {
  useDecideEligibilityMutation,
  useGetEligibilityCaseQuery,
  useGetEligibilityHistoryQuery,
} from '@project/Store/Api/admin.api'
import type { EligibilityDecision } from '@project/Types/Features/admin'
import {
  CLASSIFICATION_LABELS,
  FORM_TRACK_LABELS,
  labelOf,
  POSITION_LABELS,
  PRODUCT_TYPE_LABELS,
} from '@project/Utils/adminLookups'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import EligibilityDecisionDialog from './EligibilityDecisionDialog'
import EligibilityHistoryTable from './EligibilityHistoryTable'
import { canHold, getMissingPrerequisites, isOpen } from './eligibilityRules'
import { confirmBlockedReason } from './eligibilityText'

const KEY = 'admin.eligibility'

const EligibilityDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()

  const {
    data: detail,
    isLoading,
    isError,
    error,
  } = useGetEligibilityCaseQuery(id)
  const { data: history } = useGetEligibilityHistoryQuery(id)
  const [decide, { isLoading: isDeciding }] = useDecideEligibilityMutation()
  const [decision, setDecision] = useState<EligibilityDecision | null>(null)

  const backLink = (
    <Link
      to={AppPaths.ADMIN_ELIGIBILITY}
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
          {getErrorMessage(t, error, 'admin.errors.loadEligibilityDetail')}
        </div>
      </div>
    )
  }

  const handleConfirm = async (value: EligibilityDecision, comment: string) => {
    try {
      await decide({ id: detail.id, decision: value, comment }).unwrap()
      showSuccessToast(t(`${KEY}.toast.${value}`, { name: detail.fullName }))
      setDecision(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, 'admin.errors.decisionFailed'))
    }
  }

  const { picApproval, adminApproval, eligibilityDecision } = detail
  const open = isOpen(detail)
  const blocked = confirmBlockedReason(
    t,
    detail.fullName,
    getMissingPrerequisites(detail)
  )

  const decisionButtons = (
    <>
      <span title={blocked ?? undefined}>
        <Button
          variant="success"
          size="sm"
          isDisabled={blocked !== null}
          onClick={() => {
            setDecision('ELIGIBLE')
          }}
        >
          <Check className="mr-1.5 h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.dialog.ELIGIBLE.confirm`)}
        </Button>
      </span>
      {canHold(detail) && (
        <Button
          variant="warning"
          size="sm"
          onClick={() => {
            setDecision('ON_HOLD')
          }}
        >
          <Pause className="mr-1.5 h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.dialog.ON_HOLD.confirm`)}
        </Button>
      )}
      <Button
        variant="danger"
        size="sm"
        onClick={() => {
          setDecision('REJECTED')
        }}
      >
        <X className="mr-1.5 h-4 w-4" aria-hidden="true" />
        {t(`${KEY}.dialog.REJECTED.confirm`)}
      </Button>
    </>
  )

  return (
    <div>
      {backLink}

      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {detail.fullName}
          </h1>
          <p className="mt-0.5 text-sm text-gray-600">
            {detail.agentCode} · {detail.companyName}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600">
            <span>{t(`${KEY}.detail.eligibility`)}</span>
            <StatusBadge status={detail.eligibilityStatus} />
          </div>
        </div>
        <Link
          to={agentApprovalDetailPath(detail.id)}
          className="inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.detail.viewRegistration`)}
        </Link>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <SectionCard title={t(`${KEY}.detail.sections.summary`)}>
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
                {
                  label: t(`${KEY}.detail.fields.nik`),
                  value: detail.nik,
                },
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
                  label: t(`${KEY}.detail.fields.productType`),
                  value: labelOf(t, PRODUCT_TYPE_LABELS, detail.productType),
                },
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
                  label: t(`${KEY}.detail.fields.scheme`),
                  value: detail.scheme,
                },
              ]}
            />
          </SectionCard>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                ]}
              />
            </SectionCard>

            <SectionCard title={t(`${KEY}.detail.sections.adminApproval`)}>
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
            </SectionCard>

            <SectionCard title={t(`${KEY}.detail.sections.financial`)}>
              <StatusBadge status={detail.financialVerificationStatus} />
            </SectionCard>
          </div>
        </div>

        <div>
          <SectionCard title={t(`${KEY}.detail.sections.decision`)}>
            <div className="mb-3">
              <StatusBadge status={detail.eligibilityStatus} />
            </div>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.detail.fields.decidedBy`),
                  value: eligibilityDecision.decidedBy,
                },
                {
                  label: t(`${KEY}.detail.fields.decidedAt`),
                  value: formatDisplayDateTime(eligibilityDecision.decidedAt),
                },
                {
                  label: t(`${KEY}.detail.fields.comment`),
                  value: eligibilityDecision.comment,
                  wide: true,
                },
              ]}
            />
            <div className="mt-4 border-t border-gray-100 pt-4">
              {open ? (
                <>
                  <div className="flex flex-wrap gap-2">{decisionButtons}</div>
                  {blocked && (
                    <p className="mt-2 text-xs text-gray-600">{blocked}</p>
                  )}
                </>
              ) : (
                <p className="text-sm text-gray-600">
                  {t(`${KEY}.detail.final.${detail.eligibilityStatus}`)}
                </p>
              )}
            </div>
          </SectionCard>
        </div>
      </div>

      <SectionCard title={t(`${KEY}.detail.sections.history`)} className="mt-4">
        {history ? (
          <EligibilityHistoryTable items={history} />
        ) : (
          <div className="h-16 animate-pulse rounded bg-gray-100" />
        )}
      </SectionCard>

      <EligibilityDecisionDialog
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

export default EligibilityDetailPage
