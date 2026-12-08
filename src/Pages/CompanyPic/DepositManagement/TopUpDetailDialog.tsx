import type React from 'react'

import { FieldList } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import Loader from '@project/Components/Common/Loader'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { useGetDepositQuery } from '@project/Store/Api/companyPic.api'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import { formatCurrency } from '@project/Utils/stringUtils'

const KEY = 'companyPic.depositManagement'

interface TopUpDetailDialogProps {
  id: string
  onClose: () => void
  /** Opens the correction form for a returned top-up */
  onCorrect: (id: string) => void
}

/**
 * Read-only top-up details with the Finance remark and history. A returned
 * top-up offers "Correct and resubmit", which opens the top-up form.
 */
const TopUpDetailDialog: React.FC<TopUpDetailDialogProps> = ({
  id,
  onClose,
  onCorrect,
}) => {
  const { t } = useAppTranslation()
  const { data: detail, isLoading, isError, error } = useGetDepositQuery(id)
  let body: React.ReactNode
  if (isLoading) {
    body = (
      <div className="flex justify-center py-10 text-primary-600">
        <Loader size="lg" />
      </div>
    )
  } else if (isError || !detail) {
    body = (
      <p role="alert" className="text-sm text-danger-700">
        {getErrorMessage(t, error, `${KEY}.errors.load`)}
      </p>
    )
  } else {
    body = (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <StatusBadge status={detail.status} />
        </div>
        {detail.remark && (
          <div className="rounded-lg border border-warning-200 bg-warning-50 p-3 text-sm text-warning-900">
            <p className="font-medium">{t(`${KEY}.detail.financeRemark`)}</p>
            <p className="mt-1">{detail.remark}</p>
          </div>
        )}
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
            {
              label: t(`${KEY}.form.proof`),
              value: detail.proof.fileName,
            },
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
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wide text-gray-600 uppercase">
            {t(`${KEY}.detail.history`)}
          </p>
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
        </div>
        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <Button variant="secondary" onClick={onClose}>
            {t('common.close')}
          </Button>
          {detail.status === 'RETURNED' && (
            <Button
              onClick={() => {
                onCorrect(id)
              }}
            >
              {t(`${KEY}.detail.correct`)}
            </Button>
          )}
        </div>
      </div>
    )
  }

  return (
    <Modal isOpen onClose={onClose} size="lg" title={t(`${KEY}.detail.title`)}>
      {body}
    </Modal>
  )
}

export default TopUpDetailDialog
