import type React from 'react'

import Loader from '@project/Components/Common/Loader'
import { useAppTranslation } from '@project/i18n'
import { useGetLspCertificateEmailLogQuery } from '@project/Store/Api/lsp.api'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import {
  LSP_CERTIFICATE_EMAIL_STATUS_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'

const KEY = 'lsp.certificates'
const TH =
  'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

interface CertificateEmailLogTableProps {
  id: string
}

/** Emails sent for a certificate: Sent at, Recipient, Trigger, Delivery status. */
const CertificateEmailLogTable: React.FC<CertificateEmailLogTableProps> = ({
  id,
}) => {
  const { t } = useAppTranslation()
  const {
    data = [],
    isLoading,
    isError,
  } = useGetLspCertificateEmailLogQuery(id)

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
        {t(`${KEY}.detail.errors.load`)}
      </p>
    )
  }
  if (data.length === 0) {
    return (
      <p className="text-sm text-gray-600">{t(`${KEY}.detail.emailEmpty`)}</p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={TH}>{t(`${KEY}.emailLogColumns.sentAt`)}</th>
            <th className={TH}>{t(`${KEY}.emailLogColumns.recipient`)}</th>
            <th className={TH}>{t(`${KEY}.emailLogColumns.trigger`)}</th>
            <th className={TH}>{t(`${KEY}.emailLogColumns.deliveryStatus`)}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border-b border-gray-100 text-sm">
              <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                {formatDisplayDateTime(item.sentAt)}
              </td>
              <td className="px-3 py-2 text-gray-700">{item.recipientEmail}</td>
              <td className="px-3 py-2 text-gray-700">
                {t(`${KEY}.emailTrigger.${item.trigger}`)}
              </td>
              <td className="px-3 py-2 text-gray-700">
                {lspLabel(
                  t,
                  LSP_CERTIFICATE_EMAIL_STATUS_LABELS,
                  item.deliveryStatus
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CertificateEmailLogTable
