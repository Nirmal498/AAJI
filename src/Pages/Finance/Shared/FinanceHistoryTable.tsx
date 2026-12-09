import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import { labelOf } from '@project/Utils/financeLookups'

export interface FinanceHistoryRow {
  id: string
  date: string
  action: string
  performedBy: string
  comment: string | null
}

interface FinanceHistoryTableProps {
  items: FinanceHistoryRow[]
  /** i18n key per action code */
  actionLabels: Record<string, string>
}

const KEY = 'finance.history'

/** Audit trail: Date, Action, Performed by, Remark. Newest first. */
const FinanceHistoryTable: React.FC<FinanceHistoryTableProps> = ({
  items,
  actionLabels,
}) => {
  const { t } = useAppTranslation()

  if (items.length === 0) {
    return <p className="text-sm text-gray-600">{t(`${KEY}.empty`)}</p>
  }

  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={th}>{t(`${KEY}.columns.date`)}</th>
            <th className={th}>{t(`${KEY}.columns.action`)}</th>
            <th className={th}>{t(`${KEY}.columns.performedBy`)}</th>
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
                {labelOf(t, actionLabels, item.action)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {item.performedBy}
              </td>
              <td className="px-3 py-2 text-sm break-words text-gray-700">
                {item.comment ?? '–'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default FinanceHistoryTable
