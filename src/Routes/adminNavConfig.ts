import {
  Activity,
  Award,
  BarChart3,
  BellRing,
  Building2,
  Database,
  Gauge,
  KeyRound,
  Layers,
  List,
  ListChecks,
  type LucideIcon,
  Mail,
  MapPin,
  ScrollText,
  Settings,
  ShieldCheck,
  ShieldHalf,
  UserCheck,
  UserCog,
  UserRoundCheck,
  Users,
} from 'lucide-react'

import { AppPaths } from '@project/Routes/paths'

/**
 * AAJI Admin side navigation.
 * Labels follow SOW wording. `implemented: false` entries route to a
 * placeholder page until their module is built.
 */
export interface AdminNavLeaf {
  /** i18n key for the menu label */
  labelKey: string
  path: string
  icon: LucideIcon
  /** SOW module number this item comes from */
  sowModule: number
  implemented: boolean
}

export interface AdminNavGroup {
  labelKey: string
  icon: LucideIcon
  children: AdminNavLeaf[]
}

export type AdminNavItem = AdminNavLeaf | AdminNavGroup

export const isNavGroup = (item: AdminNavItem): item is AdminNavGroup =>
  'children' in item

export const adminNav: AdminNavItem[] = [
  {
    labelKey: 'admin.nav.items.dashboard',
    path: AppPaths.ADMIN_DASHBOARD,
    icon: Gauge,
    sowModule: 17,
    implemented: false,
  },
  {
    labelKey: 'admin.nav.items.agentApprovals',
    path: AppPaths.ADMIN_AGENT_APPROVALS,
    icon: UserCheck,
    sowModule: 3,
    implemented: true,
  },
  {
    labelKey: 'admin.nav.items.eligibility',
    path: AppPaths.ADMIN_ELIGIBILITY,
    icon: ShieldCheck,
    sowModule: 6,
    implemented: false,
  },
  {
    labelKey: 'admin.nav.items.reports',
    path: AppPaths.ADMIN_REPORTS,
    icon: BarChart3,
    sowModule: 17,
    implemented: false,
  },
  {
    labelKey: 'admin.nav.items.masterData',
    icon: Database,
    children: [
      {
        labelKey: 'admin.nav.items.companies',
        path: AppPaths.ADMIN_MASTER_COMPANIES,
        icon: Building2,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.assessors',
        path: AppPaths.ADMIN_MASTER_ASSESSORS,
        icon: UserRoundCheck,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.assessmentCenters',
        path: AppPaths.ADMIN_MASTER_ASSESSMENT_CENTERS,
        icon: MapPin,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.certificationSchemes',
        path: AppPaths.ADMIN_MASTER_CERTIFICATION_SCHEMES,
        icon: Award,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.competencyLevels',
        path: AppPaths.ADMIN_MASTER_COMPETENCY_LEVELS,
        icon: Layers,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.roles',
        path: AppPaths.ADMIN_MASTER_ROLES,
        icon: Users,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.permissions',
        path: AppPaths.ADMIN_MASTER_PERMISSIONS,
        icon: KeyRound,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.notificationTemplates',
        path: AppPaths.ADMIN_MASTER_NOTIFICATION_TEMPLATES,
        icon: BellRing,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.emailTemplates',
        path: AppPaths.ADMIN_MASTER_EMAIL_TEMPLATES,
        icon: Mail,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.lookupValues',
        path: AppPaths.ADMIN_MASTER_LOOKUP_VALUES,
        icon: List,
        sowModule: 18,
        implemented: false,
      },
    ],
  },
  {
    labelKey: 'admin.nav.items.systemAdministration',
    icon: Settings,
    children: [
      {
        labelKey: 'admin.nav.items.userManagement',
        path: AppPaths.ADMIN_SYSTEM_USERS,
        icon: UserCog,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.rbac',
        path: AppPaths.ADMIN_SYSTEM_RBAC,
        icon: ShieldHalf,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.auditLogs',
        path: AppPaths.ADMIN_SYSTEM_AUDIT_LOGS,
        icon: ScrollText,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.activityLogs',
        path: AppPaths.ADMIN_SYSTEM_ACTIVITY_LOGS,
        icon: Activity,
        sowModule: 18,
        implemented: false,
      },
      {
        labelKey: 'admin.nav.items.systemConfiguration',
        path: AppPaths.ADMIN_SYSTEM_CONFIGURATION,
        icon: ListChecks,
        sowModule: 18,
        implemented: false,
      },
    ],
  },
]

/** Every leaf item, flattened. Used to register placeholder routes. */
export const adminNavLeaves: AdminNavLeaf[] = adminNav.flatMap((item) =>
  isNavGroup(item) ? item.children : [item]
)
