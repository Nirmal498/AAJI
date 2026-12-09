import { Link } from 'react-router-dom'
import { HandCoins } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import { financeNewDeductionPath } from '@project/Routes/paths'
import type { CompanyAccount } from '@project/Types/Features/finance'
import { money } from '@project/Utils/financeLookups'

const KEY = 'finance.feeDeductions.accounts'

interface CompanyAccountsTableProps {
  accounts: CompanyAccount[]
}

/** True when at least one candidate's fee fits in the balance. */
const canDeduct = (account: CompanyAccount): boolean =>
  account.candidatesDue > 0 && account.balance >= account.feePerCandidate

/**
 * Balance per company: approved top-ups minus deductions, next to the fees
 * still due. Companies with candidates due come first.
 */
const CompanyAccountsTable: React.FC<CompanyAccountsTableProps> = ({
  accounts,
}) => {
  const { t } = useAppTranslation()
  const rows = [...accounts].sort(
    (a, b) =>
      Number(b.candidatesDue > 0) - Number(a.candidatesDue > 0) ||
      a.companyName.localeCompare(b.companyName)
  )

  if (rows.length === 0) {
    return <p className="text-sm text-gray-600">{t(`${KEY}.empty`)}</p>
  }

  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'
  const num = 'px-3 py-2 text-right text-sm whitespace-nowrap text-gray-800'

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={th}>{t(`${KEY}.columns.company`)}</th>
            <th className={`${th} text-right`}>
              {t(`${KEY}.columns.balance`)}
            </th>
            <th className={`${th} text-right`}>
              {t(`${KEY}.columns.pending`)}
            </th>
            <th className={`${th} text-right`}>
              {t(`${KEY}.columns.candidatesDue`)}
            </th>
            <th className={`${th} text-right`}>
              {t(`${KEY}.columns.feesDue`)}
            </th>
            <th className={`${th} text-right`}>
              {t(`${KEY}.columns.shortfall`)}
            </th>
            <th className={th}>
              <span className="sr-only">{t(`${KEY}.columns.actions`)}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((account) => (
            <tr
              key={account.companyId}
              className="border-b border-gray-100 align-middle"
            >
              <td className="px-3 py-2 text-sm font-medium text-gray-900">
                {account.companyName}
              </td>
              <td className={num}>{money(account.balance)}</td>
              <td className={num}>
                {account.pendingCount > 0
                  ? t(`${KEY}.pendingValue`, {
                      count: account.pendingCount,
                      amount: money(account.pendingTopUps),
                    })
                  : '–'}
              </td>
              <td className={num}>{account.candidatesDue}</td>
              <td className={num}>{money(account.feesDue)}</td>
              <td
                className={`${num} ${account.shortfall > 0 ? 'font-semibold text-danger-700' : ''}`}
              >
                {account.shortfall > 0 ? money(account.shortfall) : '–'}
              </td>
              <td className="px-3 py-2 text-right text-sm whitespace-nowrap">
                {canDeduct(account) ? (
                  <Link
                    to={financeNewDeductionPath(account.companyId)}
                    className="inline-flex items-center gap-1 font-medium text-primary-700 hover:underline"
                  >
                    <HandCoins className="h-4 w-4" aria-hidden="true" />
                    {t(`${KEY}.deduct`)}
                  </Link>
                ) : (
                  <span className="text-xs text-gray-500">
                    {account.candidatesDue === 0
                      ? t(`${KEY}.nothingDue`)
                      : t(`${KEY}.balanceTooLow`)}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CompanyAccountsTable
