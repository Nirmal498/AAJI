import type React from 'react'

import Loader from '@project/Components/Common/Loader'
import { useAppTranslation } from '@project/i18n'
import { useGetLspCertificateHistoryQuery } from '@project/Store/Api/lsp.api'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import {
  LSP_CERTIFICATE_HISTORY_ACTION_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'

const KEY = 'lsp.certificates.history'
const TH =
  'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

interface CertificateHistoryTableProps {
  id: string
}

/** Certificate history: Date, Action, Performed by, Comment. */
const CertificateHistoryTable: React.FC<CertificateHistoryTableProps> = ({
  id,
}) => {
  const { t } = useAppTranslation()
  const { data = [], isLoading, isError } = useGetLspCertificateHistoryQuery(id)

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
        {t('lsp.certificates.detail.errors.load')}
      </p>
    )
  }
  if (data.length === 0) {
    return <p className="text-sm text-gray-600">{t(`${KEY}.empty`)}</p>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={TH}>{t(`${KEY}.columns.date`)}</th>
            <th className={TH}>{t(`${KEY}.columns.action`)}</th>
            <th className={TH}>{t(`${KEY}.columns.performedBy`)}</th>
            <th className={TH}>{t(`${KEY}.columns.comment`)}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border-b border-gray-100 text-sm">
              <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                {formatDisplayDateTime(item.date)}
              </td>
              <td className="px-3 py-2 font-medium text-gray-900">
                {lspLabel(
                  t,
                  LSP_CERTIFICATE_HISTORY_ACTION_LABELS,
                  item.action
                )}
              </td>
              <td className="px-3 py-2 text-gray-700">{item.performedBy}</td>
              <td className="px-3 py-2 text-gray-700">{item.comment ?? '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CertificateHistoryTable
