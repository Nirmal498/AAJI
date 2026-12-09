import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import InvoiceDocument from '@project/Components/Finance/InvoiceDocument'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths } from '@project/Routes/paths'
import { useGetCompanyPicInvoiceQuery } from '@project/Store/Api/companyPic.api'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'

const KEY = 'companyPic.depositManagement.invoices'

/** Read-only view of an invoice AAJI Finance sent to the Company PIC. */
const InvoiceDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error } = useGetCompanyPicInvoiceQuery(id, {
    refetchOnMountOrArgChange: true,
  })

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
        <div className="h-96 animate-pulse rounded-lg bg-gray-200" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div>
        {backLink}
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          {getErrorMessage(t, error, `${KEY}.loadError`)}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl">
      {backLink}
      <p className="mb-3 text-sm text-gray-600">
        {t(`${KEY}.receivedOn`, { date: formatDisplayDateTime(data.sentAt) })}
      </p>
      <InvoiceDocument invoice={data} />
    </div>
  )
}

export default InvoiceDetailPage
