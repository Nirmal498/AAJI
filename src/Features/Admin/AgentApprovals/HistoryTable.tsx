import type React from 'react'

import StatusBadge from '@project/Features/Admin/components/StatusBadge'
import { HISTORY_ACTION_LABELS, labelOf } from '@project/Features/Admin/lookups'
import type { ApprovalHistoryItem } from '@project/Features/Admin/types'
import { useAppTranslation } from '@project/i18n'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'

interface HistoryTableProps {
  items: ApprovalHistoryItem[]
}

/** Approval history: Date, Action, Performed by, Role, From, To, Comment. */
const HistoryTable: React.FC<HistoryTableProps> = ({ items }) => {
  const { t } = useAppTranslation()

  if (items.length === 0) {
    return (
      <p className="text-sm text-gray-600">
        {t('admin.agentApprovals.history.empty')}
      </p>
    )
  }

  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={th}>
              {t('admin.agentApprovals.history.columns.date')}
            </th>
            <th className={th}>
              {t('admin.agentApprovals.history.columns.action')}
            </th>
            <th className={th}>
              {t('admin.agentApprovals.history.columns.performedBy')}
            </th>
            <th className={th}>
              {t('admin.agentApprovals.history.columns.role')}
            </th>
            <th className={th}>
              {t('admin.agentApprovals.history.columns.fromStatus')}
            </th>
            <th className={th}>
              {t('admin.agentApprovals.history.columns.toStatus')}
            </th>
            <th className={th}>
              {t('admin.agentApprovals.history.columns.comment')}
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-gray-100 align-top">
              <td className="px-3 py-2 text-sm whitespace-nowrap text-gray-800">
                {formatDisplayDateTime(item.date)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {labelOf(t, HISTORY_ACTION_LABELS, item.action)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {item.performedBy}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {t(`roles.${item.role}`)}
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

export default HistoryTable
