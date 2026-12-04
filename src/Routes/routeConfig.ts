import { lazy } from 'react'

import type { RouteConfig } from '@project/Types/Features/routes'

import { AppPaths } from './paths'

// ─── Lazy page imports ────────────────────────────────────────────────────────
// Each page is a separate JS chunk — only loaded when the route is visited.

const ProfilePage = lazy(() => import('@project/Pages/Profile/ProfilePage'))

const SimpleAgentRegistrationPage = lazy(
  () => import('@project/Pages/Agent/RegistrationPage/RegistrationPage')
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
