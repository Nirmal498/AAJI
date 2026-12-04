import { lazy } from 'react'

import { adminNavLeaves } from '@project/Routes/adminNavConfig'
import { AppRole } from '@project/Types/Features/auth'
import type { RouteConfig } from '@project/Types/Features/routes'

import { AppPaths } from './paths'

// ─── Lazy page imports ────────────────────────────────────────────────────────
// Each page is a separate JS chunk — only loaded when the route is visited.

const ProfilePage = lazy(() => import('@project/Pages/Profile/ProfilePage'))

const SimpleAgentRegistrationPage = lazy(
  () => import('@project/Pages/Agent/RegistrationPage/RegistrationPage')
)
const AdminPlaceholderPage = lazy(
  () => import('@project/Pages/Admin/AdminPlaceholderPage')
)
const DashboardPage = lazy(
  () => import('@project/Pages/Admin/Dashboard/DashboardPage')
)
const AgentApprovalsListPage = lazy(
  () => import('@project/Pages/Admin/AgentApprovals/AgentApprovalsListPage')
)
const AgentApprovalDetailPage = lazy(
  () => import('@project/Pages/Admin/AgentApprovals/AgentApprovalDetailPage')
)
const EligibilityListPage = lazy(
  () => import('@project/Pages/Admin/Eligibility/EligibilityListPage')
)
const EligibilityDetailPage = lazy(
  () => import('@project/Pages/Admin/Eligibility/EligibilityDetailPage')
)
const ReportsCatalogPage = lazy(
  () => import('@project/Pages/Admin/Reports/ReportsCatalogPage')
)
const ReportViewPage = lazy(
  () => import('@project/Pages/Admin/Reports/ReportViewPage')
)
const NotFoundPage = lazy(() => import('@project/Pages/Errors/NotFoundPage'))
const UnauthorizedPage = lazy(
  () => import('@project/Pages/Errors/UnauthorizedPage')
)

// ─── Route config ─────────────────────────────────────────────────────────────
//
// To add a new page:
//   1. Create the page component in src/Pages/
//   2. Add a lazy import above
//   3. Add one entry to the correct array below with the correct roles + layout
//   That's it — guards, layouts, and nav menus all derive from this config.
//
// roles: undefined  → all authenticated users
// roles: []         → public (no auth required)
// roles: [...]      → only listed roles

// ─── AAJI Admin routes ────────────────────────────────────────────────────────
// Navigation (with groups) comes from Routes/adminNavConfig.ts. Items that
// are not built yet all render AdminPlaceholderPage.

const ADMIN_ROLES = [AppRole.ADMIN, AppRole.DIRECTOR]

const adminPlaceholderRoutes: RouteConfig[] = adminNavLeaves
  .filter((leaf) => !leaf.implemented)
  .map((leaf) => ({
    path: leaf.path,
    component: AdminPlaceholderPage,
    layout: 'admin',
    showInNav: false,
    roles: ADMIN_ROLES,
  }))

const adminRoutes: RouteConfig[] = [
  {
    path: AppPaths.ADMIN_DASHBOARD,
    component: DashboardPage,
    layout: 'admin',
    label: 'Dashboard',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_AGENT_APPROVALS,
    component: AgentApprovalsListPage,
    layout: 'admin',
    label: 'Agent Approvals',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_AGENT_APPROVAL_DETAIL,
    component: AgentApprovalDetailPage,
    layout: 'admin',
    label: 'Agent Approval',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_ELIGIBILITY,
    component: EligibilityListPage,
    layout: 'admin',
    label: 'Eligibility',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_ELIGIBILITY_DETAIL,
    component: EligibilityDetailPage,
    layout: 'admin',
    label: 'Eligibility Case',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_REPORTS,
    component: ReportsCatalogPage,
    layout: 'admin',
    label: 'Reports',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  {
    path: AppPaths.ADMIN_REPORT_VIEW,
    component: ReportViewPage,
    layout: 'admin',
    label: 'Report',
    showInNav: false,
    roles: ADMIN_ROLES,
  },
  ...adminPlaceholderRoutes,
]

// ─── Protected Routes — require authentication ────────────────────────────────

export const protectedRoutes: RouteConfig[] = [
  // ── Shared — all authenticated roles ──────────────────────────────────────

  {
    path: AppPaths.PROFILE,
    component: ProfilePage,
    layout: 'main',
    label: 'Profile',
    showInNav: false,
    // roles omitted → every authenticated user can access this route
  },

  // ── AAJI Admin + Director only ──────────────────────────────────────────────
  ...adminRoutes,
]

// ─── Public Routes — no authentication required ─────────────────────────────

export const publicRoutes: RouteConfig[] = [
  // ── Agent Registration — open to everyone (no login required) ─────────────
  {
    path: AppPaths.AGENT_REGISTRATION,
    component: SimpleAgentRegistrationPage,
    layout: 'main',
    label: 'Agent Registration',
    icon: 'file-text',
    showInNav: true,
    roles: [], // public — no auth required
  },
]

export const errorRoutes: RouteConfig[] = [
  {
    path: AppPaths.UNAUTHORIZED,
    component: UnauthorizedPage,
    layout: 'none',
  },
  {
    path: AppPaths.NOT_FOUND,
    component: NotFoundPage,
    layout: 'none',
  },
]
