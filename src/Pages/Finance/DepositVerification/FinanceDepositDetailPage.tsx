import { Link, useParams } from 'react-router-dom'
import { Check, FileText, HandCoins, X } from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, financeNewDeductionPath } from '@project/Routes/paths'
import { useGetDepositTransactionQuery } from '@project/Store/Api/finance.api'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  DEPOSIT_HISTORY_ACTION_LABELS,
  money,
} from '@project/Utils/financeLookups'

import {
  BackLink,
  DetailError,
  DetailHeader,
  DetailLoading,
} from '../Shared/DetailStates'
import FinanceHistoryTable from '../Shared/FinanceHistoryTable'

import FinanceDepositDecisionDialog from './FinanceDepositDecisionDialog'
import { useDepositDecision } from './useDepositDecision'

const KEY = 'finance.depositDetail'

const formatSize = (bytes: number): string =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${String(Math.max(1, Math.round(bytes / 1024)))} KB`

const FinanceDepositDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const {
    data: detail,
    isLoading,
    isError,
    error,
  } = useGetDepositTransactionQuery(id)
  const decision = useDepositDecision()

  const backLink = (
    <BackLink
      to={AppPaths.FINANCE_DEPOSIT_VERIFICATION}
      label={t(`${KEY}.back`)}
    />
  )

  if (isLoading) return <DetailLoading backLink={backLink} />
  if (isError || !detail) {
    return (
      <DetailError
        backLink={backLink}
        message={getErrorMessage(t, error, 'finance.errors.loadDetail')}
      />
    )
  }

  const isPending = detail.status === 'PENDING'
  const { account } = detail
  const canDeduct = account.candidatesDue > 0 && account.balance > 0

  return (
    <div>
      {backLink}

      <DetailHeader
        title={money(detail.amount)}
        subtitle={`${detail.companyName} · ${detail.bankReference}`}
        badges={
          <>
            <span>{t(`${KEY}.status`)}</span>
            <StatusBadge status={detail.status} />
          </>
        }
        actions={
          isPending && (
            <>
              <Button
                variant="success"
                size="sm"
                onClick={() => {
                  decision.open(detail, 'APPROVED')
                }}
              >
                <Check className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {t(`${KEY}.approve`)}
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  decision.open(detail, 'RETURNED')
                }}
              >
                <X className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {t(`${KEY}.return`)}
              </Button>
            </>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <SectionCard title={t(`${KEY}.sections.transaction`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.fields.company`),
                  value: detail.companyName,
                },
                {
                  label: t(`${KEY}.fields.amount`),
                  value: money(detail.amount),
                },
                {
                  label: t(`${KEY}.fields.transferDate`),
                  value: formatDisplayDate(detail.transferDate),
                },
                {
                  label: t(`${KEY}.fields.bankReference`),
                  value: (
                    <span className="font-mono">{detail.bankReference}</span>
                  ),
                },
                {
                  label: t(`${KEY}.fields.submittedBy`),
                  value: detail.submittedBy,
                },
                {
                  label: t(`${KEY}.fields.submittedAt`),
                  value: formatDisplayDateTime(detail.submittedAt),
                },
              ]}
            />
          </SectionCard>

          <SectionCard title={t(`${KEY}.sections.proof`)}>
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
              <FileText
                className="h-8 w-8 shrink-0 text-gray-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-900">
                  {detail.proof.fileName}
                </p>
                <p className="text-xs text-gray-600">
                  {detail.proof.mimeType} · {formatSize(detail.proof.sizeBytes)}
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-gray-600">
              {t(`${KEY}.proofHint`)}
            </p>
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title={t(`${KEY}.sections.decision`)}>
            <div className="mb-3">
              <StatusBadge status={detail.status} />
            </div>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.fields.verifiedBy`),
                  value: detail.verifiedBy,
                },
                {
                  label: t(`${KEY}.fields.verifiedAt`),
                  value: formatDisplayDateTime(detail.verifiedAt),
                },
                {
                  label: t(`${KEY}.fields.remark`),
                  value: detail.remark,
                  wide: true,
                },
              ]}
            />
            <p className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-600">
              {t(`${KEY}.final.${detail.status}`)}
            </p>
          </SectionCard>

          <SectionCard title={t(`${KEY}.sections.account`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.fields.balance`),
                  value: money(account.balance),
                },
                {
                  label: t(`${KEY}.fields.candidatesDue`),
                  value: t(`${KEY}.candidatesDueValue`, {
                    count: account.candidatesDue,
                    amount: money(account.feesDue),
                  }),
                },
              ]}
            />
            <p className="mt-3 text-xs text-gray-600">
              {t(`${KEY}.accountHint`)}
            </p>
            {canDeduct && (
              <Link
                to={financeNewDeductionPath(detail.companyId)}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary-700 hover:underline"
              >
                <HandCoins className="h-4 w-4" aria-hidden="true" />
                {t(`${KEY}.deductFees`)}
              </Link>
            )}
          </SectionCard>
        </div>
      </div>

      <SectionCard title={t(`${KEY}.sections.history`)} className="mt-4">
        <FinanceHistoryTable
          items={detail.history}
          actionLabels={DEPOSIT_HISTORY_ACTION_LABELS}
        />
      </SectionCard>

      <FinanceDepositDecisionDialog
        decision={decision.target?.decision ?? null}
        deposit={decision.target?.deposit ?? null}
        isSubmitting={decision.isSubmitting}
        onClose={decision.close}
        onConfirm={(value, comment) => {
          void decision.confirm(value, comment)
        }}
      />
    </div>
  )
}

export default FinanceDepositDetailPage
