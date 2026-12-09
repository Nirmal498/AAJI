import {
  BarChart3,
  FileText,
  Gauge,
  HandCoins,
  type LucideIcon,
  Wallet,
} from 'lucide-react'

import { AppPaths } from '@project/Routes/paths'

/**
 * AAJI Finance side navigation (SOW Module 5).
 * Labels follow SOW wording. `implemented: false` entries route to a
 * placeholder page until their module is built.
 */
export interface FinanceNavLeaf {
  /** i18n key for the menu label */
  labelKey: string
  path: string
  icon: LucideIcon
  /** SOW module number this item comes from */
  sowModule: number
  implemented: boolean
}

export type FinanceNavItem = FinanceNavLeaf

export const financeNav: FinanceNavItem[] = [
  {
    labelKey: 'finance.nav.items.dashboard',
    path: AppPaths.FINANCE_DASHBOARD,
    icon: Gauge,
    sowModule: 5,
    implemented: true,
  },
  {
    labelKey: 'finance.nav.items.depositVerification',
    path: AppPaths.FINANCE_DEPOSIT_VERIFICATION,
    icon: Wallet,
    sowModule: 5,
    implemented: true,
  },
  {
    labelKey: 'finance.nav.items.feeDeductions',
    path: AppPaths.FINANCE_DEDUCTIONS,
    icon: HandCoins,
    sowModule: 5,
    implemented: true,
  },
  {
    labelKey: 'finance.nav.items.invoices',
    path: AppPaths.FINANCE_INVOICES,
    icon: FileText,
    sowModule: 5,
    implemented: true,
  },
  {
    labelKey: 'finance.nav.items.reports',
    path: AppPaths.FINANCE_REPORTS,
    icon: BarChart3,
    sowModule: 17,
    implemented: false,
  },
]

/** Every leaf item, flattened. Used to register placeholder routes. */
export const financeNavLeaves: FinanceNavLeaf[] = [...financeNav]
