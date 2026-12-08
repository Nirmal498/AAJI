import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, SquarePen } from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, companyPicDepositResubmitPath } from '@project/Routes/paths'
import { useGetDepositQuery } from '@project/Store/Api/companyPic.api'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import { formatCurrency } from '@project/Utils/stringUtils'

const KEY = 'companyPic.depositManagement'

/**
 * Top-up details as a page, like the other detail views: amount, transfer,
 * proof, Finance verification and remark, and history. A returned top-up can
 * be corrected and resubmitted from here.
 */
const TopUpDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const {
    data: detail,
    isLoading,
    isError,
    error,
  } = useGetDepositQuery(id, { refetchOnMountOrArgChange: true })

  const backLink = (
    <Link
      to={AppPaths.COMPANY_PIC_DEPOSIT_MANAGEMENT}
      className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t(`${KEY}.back`)}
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
          {getErrorMessage(t, error, `${KEY}.errors.load`)}
        </div>
      </div>
    )
  }

  return (
    <div>
      {backLink}

      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {formatCurrency(detail.amount, detail.currency)}
          </h1>
          <p className="mt-0.5 font-mono text-sm text-gray-600">
            {detail.bankReference}
          </p>
          <div className="mt-2">
            <StatusBadge status={detail.status} />
          </div>
        </div>
        {detail.status === 'RETURNED' && (
          <Button
            size="sm"
            variant="warning"
            onClick={() => {
              void navigate(companyPicDepositResubmitPath(detail.id))
            }}
          >
            <SquarePen className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.detail.correct`)}
          </Button>
        )}
      </header>

      {detail.remark && (
        <div className="mb-4 rounded-lg border border-warning-200 bg-warning-50 p-4 text-sm text-warning-900">
          <p className="font-semibold">{t(`${KEY}.detail.financeRemark`)}</p>
          <p className="mt-1">{detail.remark}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <SectionCard title={t(`${KEY}.detail.sections.transfer`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.form.amount`),
                  value: formatCurrency(detail.amount, detail.currency),
                },
                {
                  label: t(`${KEY}.form.transferDate`),
                  value: formatDisplayDate(detail.transferDate),
                },
                {
                  label: t(`${KEY}.form.bankReference`),
                  value: detail.bankReference,
                },
                { label: t(`${KEY}.form.proof`), value: detail.proof.fileName },
              ]}
            />
          </SectionCard>

          <SectionCard title={t(`${KEY}.detail.history`)}>
            <ol className="space-y-2">
              {detail.history.map((item) => (
                <li
                  key={item.id}
                  className="rounded-md border border-gray-100 bg-gray-50 px-3 py-2 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-gray-900">
                      {t(`${KEY}.historyAction.${item.action}`)}
                    </span>
                    <time className="text-xs text-gray-500">
                      {formatDisplayDateTime(item.date)}
                    </time>
                  </div>
                  <p className="text-xs text-gray-600">{item.performedBy}</p>
                  {item.comment && (
                    <p className="mt-1 text-sm text-gray-700">{item.comment}</p>
                  )}
                </li>
              ))}
            </ol>
          </SectionCard>
        </div>

        <SectionCard title={t(`${KEY}.detail.sections.verification`)}>
          <FieldList
            columns={2}
            items={[
              {
                label: t(`${KEY}.detail.submittedBy`),
                value: detail.submittedBy,
              },
              {
                label: t(`${KEY}.detail.submittedAt`),
                value: formatDisplayDateTime(detail.submittedAt),
              },
              {
                label: t(`${KEY}.detail.verifiedBy`),
                value: detail.verifiedBy,
              },
              {
                label: t(`${KEY}.detail.verifiedAt`),
                value: detail.verifiedAt
                  ? formatDisplayDateTime(detail.verifiedAt)
                  : null,
              },
            ]}
          />
        </SectionCard>
      </div>
    </div>
  )
}

export default TopUpDetailPage
