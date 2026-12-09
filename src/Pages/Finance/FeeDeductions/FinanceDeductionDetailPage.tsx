import { Link, useParams } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, financeInvoiceDetailPath } from '@project/Routes/paths'
import { useGetDeductionQuery } from '@project/Store/Api/finance.api'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import { money } from '@project/Utils/financeLookups'

import {
  BackLink,
  DetailError,
  DetailHeader,
  DetailLoading,
} from '../Shared/DetailStates'

const KEY = 'finance.deductionDetail'

const FinanceDeductionDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const { data: detail, isLoading, isError, error } = useGetDeductionQuery(id)

  const backLink = (
    <BackLink to={AppPaths.FINANCE_DEDUCTIONS} label={t(`${KEY}.back`)} />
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

  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  return (
    <div>
      {backLink}

      <DetailHeader
        title={detail.deductionNumber}
        subtitle={`${detail.companyName} · ${money(detail.amount)}`}
        actions={
          <Link
            to={financeInvoiceDetailPath(detail.invoiceId)}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary-700 hover:underline"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.viewInvoice`, { number: detail.invoiceNumber })}
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <SectionCard
          title={t(`${KEY}.sections.transaction`)}
          className="xl:col-span-2"
        >
          <FieldList
            items={[
              { label: t(`${KEY}.fields.company`), value: detail.companyName },
              {
                label: t(`${KEY}.fields.processedAt`),
                value: formatDisplayDateTime(detail.processedAt),
              },
              {
                label: t(`${KEY}.fields.processedBy`),
                value: detail.processedBy,
              },
              {
                label: t(`${KEY}.fields.fee`),
                value: t(`${KEY}.feeValue`, {
                  count: detail.candidateCount,
                  fee: money(detail.feePerCandidate),
                }),
              },
              { label: t(`${KEY}.fields.amount`), value: money(detail.amount) },
              {
                label: t(`${KEY}.fields.invoice`),
                value: detail.invoiceNumber,
              },
              {
                label: t(`${KEY}.fields.remark`),
                value: detail.remark,
                wide: true,
              },
            ]}
          />
        </SectionCard>

        <SectionCard title={t(`${KEY}.sections.balance`)}>
          <FieldList
            columns={2}
            items={[
              {
                label: t(`${KEY}.fields.balanceBefore`),
                value: money(detail.balanceBefore),
              },
              {
                label: t(`${KEY}.fields.balanceAfter`),
                value: money(detail.balanceAfter),
              },
            ]}
          />
          <p className="mt-3 text-xs text-gray-600">
            {t(`${KEY}.balanceHint`)}
          </p>
        </SectionCard>
      </div>

      <SectionCard title={t(`${KEY}.sections.candidates`)} className="mt-4">
        <p className="mb-3 text-sm text-gray-600">
          {t(`${KEY}.candidatesHint`)}
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className={th}>{t(`${KEY}.columns.name`)}</th>
                <th className={th}>{t(`${KEY}.columns.agentCode`)}</th>
                <th className={th}>{t(`${KEY}.columns.scheme`)}</th>
                <th className={`${th} text-right`}>
                  {t(`${KEY}.columns.fee`)}
                </th>
              </tr>
            </thead>
            <tbody>
              {detail.candidates.map((candidate) => (
                <tr
                  key={candidate.id}
                  className="border-b border-gray-100 text-sm text-gray-800"
                >
                  <td className="px-3 py-2 font-medium text-gray-900">
                    {candidate.fullName}
                  </td>
                  <td className="px-3 py-2">{candidate.agentCode}</td>
                  <td className="px-3 py-2">{candidate.scheme ?? '–'}</td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {money(detail.feePerCandidate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}

export default FinanceDeductionDetailPage
