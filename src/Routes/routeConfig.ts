import { lazy } from 'react'

import { AppRole } from '@project/Types/Features/auth'
import type { RouteConfig } from '@project/Types/Features/routes'

import { AppPaths } from './paths'

// ─── Lazy page imports ────────────────────────────────────────────────────────
// Each page is a separate JS chunk — only loaded when the route is visited.

const DashboardPage = lazy(
  () => import('@project/Pages/Dashboard/DashboardPage')
)
const ProfilePage = lazy(() => import('@project/Pages/Profile/ProfilePage'))
const AdminDashboardPage = lazy(
  () => import('@project/Pages/Admin/AdminDashboardPage')
)
const UserManagementPage = lazy(
  () => import('@project/Pages/Admin/UserManagementPage')
)
const ManagerDashboardPage = lazy(
  () => import('@project/Pages/Manager/ManagerDashboardPage')
)
const ReportsPage = lazy(() => import('@project/Pages/Manager/ReportsPage'))
const NotFoundPage = lazy(() => import('@project/Pages/Errors/NotFoundPage'))
const UnauthorizedPage = lazy(
  () => import('@project/Pages/Errors/UnauthorizedPage')
)

// ─── Route config ─────────────────────────────────────────────────────────────
//
// To add a new page:
//   1. Create the page component in src/Pages/
//   2. Add a lazy import above
//   3. Add one entry to the array below with the correct roles + layout
//   That's it — guards, layouts, and nav menus all derive from this config.
//
// roles: undefined  → all authenticated users
// roles: []         → public (no auth required, handled separately)
// roles: [...]      → only listed roles

export const protectedRoutes: RouteConfig[] = [
  // ── Shared — all authenticated roles ──────────────────────────────────────
  {
    path: AppPaths.DASHBOARD,
    component: DashboardPage,
    layout: 'main',
    label: 'Dashboard',
    icon: 'dashboard',
    showInNav: true,
    // roles omitted → every authenticated user can access this route
  },
  {
    path: AppPaths.PROFILE,
    component: ProfilePage,
    layout: 'main',
    label: 'Profile',
    showInNav: false,
    // roles omitted → every authenticated user can access this route
  },

  // ── Admin + Super Admin only ───────────────────────────────────────────────
  {
    path: AppPaths.ADMIN_DASHBOARD,
    component: AdminDashboardPage,
    layout: 'admin',
    label: 'Admin Dashboard',
    icon: 'admin',
    showInNav: true,
    roles: [AppRole.ADMIN, AppRole.SUPER_ADMIN],
  },
  {
    path: AppPaths.ADMIN_USERS,
    component: UserManagementPage,
    layout: 'admin',
    label: 'User Management',
    icon: 'users',
    showInNav: true,
    roles: [AppRole.ADMIN, AppRole.SUPER_ADMIN],
  },

  // ── Manager + Super Admin ──────────────────────────────────────────────────
  {
    path: AppPaths.MANAGER_DASHBOARD,
    component: ManagerDashboardPage,
    layout: 'main',
    label: 'Manager Dashboard',
    icon: 'manager',
    showInNav: true,
    roles: [AppRole.MANAGER, AppRole.SUPER_ADMIN],
  },
  {
    path: AppPaths.MANAGER_REPORTS,
    component: ReportsPage,
    layout: 'main',
    label: 'Reports',
    icon: 'reports',
    showInNav: true,
    roles: [AppRole.MANAGER, AppRole.ADMIN, AppRole.SUPER_ADMIN],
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
