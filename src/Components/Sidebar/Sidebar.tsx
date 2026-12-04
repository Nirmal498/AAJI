import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import type React from 'react'
import type { SVGProps } from 'react'

import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { AppPaths } from '@project/Routes/paths'
import { protectedRoutes } from '@project/Routes/routeConfig'
import { publicRoutes } from '@project/Routes/routeConfig'
import { useLogoutMutation } from '@project/Store/Api'
import { selectIsAuthenticated, selectUserRole } from '@project/Store/Feature'
import { useAppSelector } from '@project/Store/hooks'

// ── Icon Component ─────────────────────────────────────────────────────────

const IconMap: Record<
  string,
  (props: SVGProps<SVGSVGElement>) => React.ReactElement
> = {
  dashboard: (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    </svg>
  ),
  admin: (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  ),
  users: (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  ),
  shield: (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  'file-text': (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>
  ),
  'file-check': (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  ),
  'check-circle': (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 13l4 4L19 7"
      />
    </svg>
  ),
  'alert-circle': (props) => (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 29l6-4.167m6-4.167m-6 4.167m6-4.167m6-4.167m-6 4.167m6-4.167m6-4.167m-6 4.167m6-4.167m6-4.167M6 10l2.667 2.667a1 1 0 001.414-.414L10 9.167l2.667-2.667a1 1 0 00-1.414-1.414L8.586 7.747a1 1 0 00-.414 1.414L8 9.167l-2.667 2.667a1 1 0 001.414 1.414L8 9.167zm4.167-4.167l2.667-2.667a1 1 0 00-1.414-1.414l-2.667 2.667a1 1 0 001.414 1.414z"
      />
    </svg>
  ),
}

const Icon = ({
  name,
  ...props
}: { name: string } & SVGProps<SVGSVGElement>) => {
  const IconComponent = IconMap[name]
  if (IconComponent) {
    return <IconComponent {...props} />
  }
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" strokeWidth={2} />
    </svg>
  )
}

// ── Sidebar ────────────────────────────────────────────────────────────────

interface SidebarProps {
  isCollapsed?: boolean
  onToggle?: () => void
}

const ROUTE_LABEL_KEYS: Record<string, string> = {
  [AppPaths.DASHBOARD]: 'navigation.dashboard',
  [AppPaths.PROFILE]: 'navigation.profile',
  [AppPaths.ADMIN_DASHBOARD]: 'navigation.adminDashboard',
  [AppPaths.ADMIN_USERS]: 'navigation.userManagement',
  [AppPaths.ADMIN_ROLES]: 'navigation.roleManagement',
  [AppPaths.AGENT_REGISTRATION]: 'navigation.agentRegistration',
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed = false, onToggle }) => {
  const { t } = useAppTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const isAuthenticated = useAppSelector(selectIsAuthenticated)
  const userRole = useAppSelector(selectUserRole)
  const [logout] = useLogoutMutation()

  // Determine which routes to show based on authentication status
  const allRoutes = isAuthenticated ? protectedRoutes : publicRoutes

  // Filter routes that should show in nav and are accessible to the user's role
  // Use a Set to prevent any duplicate path rendering
  const renderedPaths = new Set<string>()
  const navItems = allRoutes.filter((route) => {
    if (!route.showInNav) return false
    if (renderedPaths.has(route.path)) return false
    renderedPaths.add(route.path)
    if (!isAuthenticated) return true
    return !route.roles || route.roles.includes(userRole as never)
  })

  const isActive = (path: string) => {
    if (path === AppPaths.DASHBOARD) {
      return location.pathname === path
    }
    return location.pathname.startsWith(path)
  }

  const getRouteLabel = (route: (typeof navItems)[number]) => {
    const key = ROUTE_LABEL_KEYS[route.path]
    return key ? t(key) : route.label
  }

  return (
    <aside className="layout__sidebar bg-gray-50 border-r border-gray-200 flex flex-col h-full">
      {/* Sidebar header */}
      <div className="px-4 py-4 flex items-center justify-between border-b border-gray-200">
        <span className="font-semibold text-gray-900 text-sm">
          {t('common.appShortName')}
        </span>
        {onToggle && (
          <button
            onClick={onToggle}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Collapse sidebar"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16m-7 6h7"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-2 py-3 space-y-1 overflow-y-auto">
        {navItems.map((route) => {
          const isCurrent = isActive(route.path)
          return (
            <NavLink
              key={route.path}
              to={route.path}
              className={({ isActive: navIsActive }) => {
                const base =
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors mb-1'
                if (navIsActive) {
                  return `${base} bg-primary-50 text-primary-700`
                }
                return `${base} text-gray-700 hover:bg-gray-100 hover:text-gray-900`
              }}
              end={route.path === AppPaths.DASHBOARD}
            >
              <span
                className={`w-5 text-center ${isCurrent ? 'text-primary-600' : 'text-gray-400'}`}
              >
                <Icon name={route.icon ?? 'dashboard'} />
              </span>
              {!isCollapsed && (
                <span className={isCurrent ? 'font-semibold' : ''}>
                  {getRouteLabel(route)}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Sidebar footer */}
      <div className="px-4 py-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-3">
          Account
        </div>
        <NavLink
          to={AppPaths.PROFILE}
          className={({ isActive }) => {
            const base =
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-gray-700 hover:bg-gray-100 hover:text-gray-900'
            return isActive ? `${base} bg-primary-50 text-primary-700` : base
          }}
        >
          <span className="w-5 text-center text-gray-400">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </span>
          {!isCollapsed && t('common.profile')}
        </NavLink>
        {isAuthenticated && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              void (async () => {
                try {
                  await logout({ refreshToken: '' }).unwrap()
                } catch {
                  // Ignore errors — logout should always complete locally
                }
                void navigate(AppPaths.LOGIN, { replace: true })
              })()
            }
            className="w-full"
          >
            {t('buttons.logout')}
          </Button>
        )}
      </div>
    </aside>
  )
}

export default Sidebar
