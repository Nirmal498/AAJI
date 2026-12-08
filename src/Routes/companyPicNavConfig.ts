import {
  Banknote,
  BarChart3,
  Bell,
  Gauge,
  type LucideIcon,
  UserCheck,
  Users,
} from 'lucide-react'

import { AppPaths } from '@project/Routes/paths'

/**
 * Company PIC side navigation.
 * Labels follow SOW wording. `implemented: false` entries route to a
 * placeholder page until their module is built.
 */
export interface CompanyPicNavLeaf {
  /** i18n key for the menu label */
  labelKey: string
  path: string
  icon: LucideIcon
  /** SOW module number this item comes from */
  sowModule: number
  implemented: boolean
}

export type CompanyPicNavItem = CompanyPicNavLeaf

export const companyPicNav: CompanyPicNavItem[] = [
  {
    labelKey: 'companyPic.nav.items.dashboard',
    path: AppPaths.COMPANY_PIC_DASHBOARD,
    icon: Gauge,
    sowModule: 2,
    implemented: true,
  },
  {
    labelKey: 'companyPic.nav.items.agentApproval',
    path: AppPaths.COMPANY_PIC_AGENT_APPROVALS,
    icon: UserCheck,
    sowModule: 2,
    implemented: true,
  },
  // {
  //   labelKey: 'companyPic.nav.items.schemeAssignment',
  //   path: AppPaths.COMPANY_PIC_SCHEME_ASSIGNMENT,
  //   icon: Zap,
  //   sowModule: 10,
  //   implemented: true,
  // },
  {
    labelKey: 'companyPic.nav.items.depositManagement',
    path: AppPaths.COMPANY_PIC_DEPOSIT_MANAGEMENT,
    icon: Banknote,
    sowModule: 4,
    implemented: true,
  },
  {
    labelKey: 'companyPic.nav.items.candidateEnrollment',
    path: AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT,
    icon: Users,
    sowModule: 8,
    implemented: true,
  },
  {
    labelKey: 'companyPic.nav.items.notifications',
    path: AppPaths.COMPANY_PIC_NOTIFICATIONS,
    icon: Bell,
    sowModule: 9,
    implemented: true,
  },
  {
    labelKey: 'companyPic.nav.items.reports',
    path: AppPaths.COMPANY_PIC_REPORTS,
    icon: BarChart3,
    sowModule: 17,
    implemented: true,
  },
]

/** Every leaf item, flattened (kept for consistency with Admin pattern). */
export const companyPicNavLeaves: CompanyPicNavLeaf[] = [...companyPicNav]
