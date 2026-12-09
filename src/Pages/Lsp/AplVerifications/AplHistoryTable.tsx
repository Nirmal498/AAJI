import type React from 'react'

import StatusBadge from '@project/Components/Admin/StatusBadge'
import Loader from '@project/Components/Common/Loader'
import { useAppTranslation } from '@project/i18n'
import { useGetAplVerificationHistoryQuery } from '@project/Store/Api/lsp.api'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import {
  LSP_APL_HISTORY_ACTION_LABELS,
  LSP_APL_HISTORY_ROLE_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'

const KEY = 'lsp.aplVerifications.history'

interface AplHistoryTableProps {
  id: string
}

/** Verification history: Date, Action, Performed by, Role, From, To, Form version, Comment. */
const AplHistoryTable: React.FC<AplHistoryTableProps> = ({ id }) => {
  const { t } = useAppTranslation()
  const {
    data = [],
    isLoading,
    isError,
  } = useGetAplVerificationHistoryQuery(id)
  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  if (isLoading) {
    return (
      <div className="flex justify-center py-4 text-primary-600">
        <Loader size="md" />
      </div>
    )
  }
  if (isError) {
    return (
      <p role="alert" className="text-sm text-danger-800">
        {t(`${KEY}.errors.load`)}
      </p>
    )
  }
  if (data.length === 0) {
    return <p className="text-sm text-gray-600">{t(`${KEY}.empty`)}</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={th}>{t(`${KEY}.columns.date`)}</th>
            <th className={th}>{t(`${KEY}.columns.action`)}</th>
            <th className={th}>{t(`${KEY}.columns.performedBy`)}</th>
            <th className={th}>{t(`${KEY}.columns.role`)}</th>
            <th className={th}>{t(`${KEY}.columns.fromStatus`)}</th>
            <th className={th}>{t(`${KEY}.columns.toStatus`)}</th>
            <th className={th}>{t(`${KEY}.columns.formVersion`)}</th>
            <th className={th}>{t(`${KEY}.columns.comment`)}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border-b border-gray-100 align-top">
              <td className="px-3 py-2 text-sm whitespace-nowrap text-gray-800">
                {formatDisplayDateTime(item.date)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {lspLabel(t, LSP_APL_HISTORY_ACTION_LABELS, item.action)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {item.performedBy}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {lspLabel(t, LSP_APL_HISTORY_ROLE_LABELS, item.role)}
              </td>
              <td className="px-3 py-2 text-sm">
                {item.fromStatus ? (
                  <StatusBadge status={item.fromStatus} />
                ) : (
                  '–'
                )}
              </td>
              <td className="px-3 py-2 text-sm">
                <StatusBadge status={item.toStatus} />
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                v{item.formVersion}
              </td>
              <td className="px-3 py-2 text-sm text-gray-700">
                {item.comment ?? '–'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AplHistoryTable
