import type React from 'react'

import StatusBadge from '@project/Components/Admin/StatusBadge'
import { useAppTranslation } from '@project/i18n'
import type { LspScheduleHistoryItem } from '@project/Types/Features/lsp'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import {
  LSP_SCHEDULE_HISTORY_ACTION_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'

const KEY = 'lsp.schedules.history'

interface ScheduleHistoryTableProps {
  items: LspScheduleHistoryItem[]
}

/** Schedule history: Date, Action, Performed by, From, To, Comment. */
const ScheduleHistoryTable: React.FC<ScheduleHistoryTableProps> = ({
  items,
}) => {
  const { t } = useAppTranslation()

  if (items.length === 0) {
    return <p className="text-sm text-gray-600">{t(`${KEY}.empty`)}</p>
  }

  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={th}>{t(`${KEY}.columns.date`)}</th>
            <th className={th}>{t(`${KEY}.columns.action`)}</th>
            <th className={th}>{t(`${KEY}.columns.performedBy`)}</th>
            <th className={th}>{t(`${KEY}.columns.fromStatus`)}</th>
            <th className={th}>{t(`${KEY}.columns.toStatus`)}</th>
            <th className={th}>{t(`${KEY}.columns.comment`)}</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-gray-100 align-top">
              <td className="px-3 py-2 text-sm whitespace-nowrap text-gray-800">
                {formatDisplayDateTime(item.date)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {lspLabel(t, LSP_SCHEDULE_HISTORY_ACTION_LABELS, item.action)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {item.performedBy}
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

export default ScheduleHistoryTable
