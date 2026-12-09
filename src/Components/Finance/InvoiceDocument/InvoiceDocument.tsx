import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import type { InvoiceDetail } from '@project/Types/Features/finance'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import { formatTaxNumber, money } from '@project/Utils/financeLookups'

const KEY = 'finance.invoiceDocument'

interface InvoiceDocumentProps {
  invoice: InvoiceDetail
}

/**
 * Printable view of an invoice: issuer, bill-to, one fee line per candidate,
 * tax base, VAT and total. Used by AAJI Finance and by the Company PIC.
 */
const InvoiceDocument: React.FC<InvoiceDocumentProps> = ({ invoice }) => {
  const { t } = useAppTranslation()
  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  return (
    <article className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
            {t(`${KEY}.title`)}
          </p>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {invoice.invoiceNumber}
          </p>
          <p className="text-sm text-gray-600">
            {t(`${KEY}.date`, {
              date: formatDisplayDate(invoice.issuedAt ?? invoice.createdAt),
            })}
          </p>
        </div>
        <div className="text-sm sm:text-right">
          <p className="font-semibold text-gray-900">{invoice.issuer.name}</p>
          <p className="text-gray-600">
            {t(`${KEY}.npwp`, { value: invoice.issuer.npwp })}
          </p>
          <p className="text-gray-600">{invoice.issuer.address}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 border-b border-gray-200 py-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium text-gray-500">
            {t(`${KEY}.billTo`)}
          </p>
          <p className="mt-0.5 font-medium text-gray-900">
            {invoice.billTo.name}
          </p>
          <p className="text-gray-600">
            {t(`${KEY}.npwp`, { value: invoice.billTo.npwp || '–' })}
          </p>
          <p className="text-gray-600">{invoice.billTo.address || '–'}</p>
        </div>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 sm:text-right">
          <dt className="text-gray-500">{t(`${KEY}.reference`)}</dt>
          <dd className="text-gray-900">{invoice.deductionNumber}</dd>
          <dt className="text-gray-500">{t(`${KEY}.taxInvoiceNumber`)}</dt>
          <dd className="font-mono text-gray-900">
            {formatTaxNumber(invoice.taxInvoiceNumber) ?? '–'}
          </dd>
          <dt className="text-gray-500">{t(`${KEY}.taxInvoiceDate`)}</dt>
          <dd className="text-gray-900">
            {formatDisplayDate(invoice.taxInvoiceDate)}
          </dd>
        </dl>
      </div>

      <div className="overflow-x-auto py-4">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className={th}>{t(`${KEY}.columns.description`)}</th>
              <th className={th}>{t(`${KEY}.columns.agentCode`)}</th>
              <th className={`${th} text-right`}>
                {t(`${KEY}.columns.amount`)}
              </th>
            </tr>
          </thead>
          <tbody>
            {invoice.lineItems.map((line) => (
              <tr
                key={line.candidateId}
                className="border-b border-gray-100 text-sm text-gray-800"
              >
                <td className="px-3 py-2">
                  {t(`${KEY}.line`, {
                    name: line.fullName,
                    scheme: line.scheme ?? '–',
                  })}
                </td>
                <td className="px-3 py-2">{line.agentCode}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  {money(line.amount)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot className="text-sm">
            <tr>
              <td colSpan={2} className="px-3 pt-3 text-right text-gray-600">
                {t(`${KEY}.subtotal`)}
              </td>
              <td className="px-3 pt-3 text-right whitespace-nowrap text-gray-900">
                {money(invoice.subtotal)}
              </td>
            </tr>
            <tr>
              <td colSpan={2} className="px-3 pt-1 text-right text-gray-600">
                {t(`${KEY}.tax`, { rate: invoice.taxRatePercent })}
              </td>
              <td className="px-3 pt-1 text-right whitespace-nowrap text-gray-900">
                {money(invoice.taxAmount)}
              </td>
            </tr>
            <tr>
              <td
                colSpan={2}
                className="px-3 pt-2 text-right font-semibold text-gray-900"
              >
                {t(`${KEY}.total`)}
              </td>
              <td className="px-3 pt-2 text-right font-semibold whitespace-nowrap text-gray-900">
                {money(invoice.totalAmount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="border-t border-gray-200 pt-3 text-xs text-gray-600">
        <p>{t(`${KEY}.settled`)}</p>
        {invoice.notes && (
          <p className="mt-1">
            <span className="font-medium text-gray-700">
              {t(`${KEY}.notes`)}:
            </span>{' '}
            {invoice.notes}
          </p>
        )}
      </div>
    </article>
  )
}

export default InvoiceDocument
