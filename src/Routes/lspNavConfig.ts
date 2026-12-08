import {
  Award,
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  Gauge,
  type LucideIcon,
  UserCheck,
  Users,
} from 'lucide-react'

import { AppPaths } from '@project/Routes/paths'

/**
 * LSP Admin side navigation (see doc/LSP-ADMIN-PANEL-FEATURES.md section 2).
 * `implemented: false` entries route to a placeholder page until their
 * module is built.
 */
export interface LspNavLeaf {
  /** i18n key for the menu label */
  labelKey: string
  path: string
  icon: LucideIcon
  /** SOW module number this item comes from */
  sowModule: number
  implemented: boolean
}

export const lspNav: LspNavLeaf[] = [
  {
    labelKey: 'lsp.nav.items.dashboard',
    path: AppPaths.LSP_DASHBOARD,
    icon: Gauge,
    sowModule: 17,
    implemented: true,
  },
  {
    labelKey: 'lsp.nav.items.schedules',
    path: AppPaths.LSP_SCHEDULES,
    icon: CalendarDays,
    sowModule: 7,
    implemented: false,
  },
  {
    labelKey: 'lsp.nav.items.enrollments',
    path: AppPaths.LSP_ENROLLMENTS,
    icon: Users,
    sowModule: 8,
    implemented: false,
  },
  {
    labelKey: 'lsp.nav.items.aplVerifications',
    path: AppPaths.LSP_APL_VERIFICATIONS,
    icon: ClipboardCheck,
    sowModule: 11,
    implemented: false,
  },
  {
    labelKey: 'lsp.nav.items.candidates',
    path: AppPaths.LSP_CANDIDATES,
    icon: UserCheck,
    sowModule: 17,
    implemented: false,
  },
  {
    labelKey: 'lsp.nav.items.assessments',
    path: AppPaths.LSP_ASSESSMENTS,
    icon: ClipboardList,
    sowModule: 14,
    implemented: false,
  },
  {
    labelKey: 'lsp.nav.items.certificates',
    path: AppPaths.LSP_CERTIFICATES,
    icon: Award,
    sowModule: 16,
    implemented: false,
  },
  {
    labelKey: 'lsp.nav.items.notifications',
    path: AppPaths.LSP_NOTIFICATIONS,
    icon: Bell,
    sowModule: 9,
    implemented: false,
  },
  {
    labelKey: 'lsp.nav.items.reports',
    path: AppPaths.LSP_REPORTS,
    icon: BarChart3,
    sowModule: 17,
    implemented: false,
  },
]

export const lspNavLeaves: LspNavLeaf[] = [...lspNav]
