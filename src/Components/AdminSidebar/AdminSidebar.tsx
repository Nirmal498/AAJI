import { useEffect, useState } from 'react'

import { NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import type React from 'react'

import {
  adminNav,
  type AdminNavGroup,
  type AdminNavLeaf,
  isNavGroup,
} from '@project/Features/Admin/navConfig'
import { useAppTranslation } from '@project/i18n'

interface AdminSidebarProps {
  /** Desktop: icon-only rail */
  isCollapsed: boolean
  /** Mobile: drawer is open */
  isMobileOpen: boolean
  onToggleCollapse: () => void
  /** Expands the rail (used when a group is clicked while collapsed) */
  onExpand: () => void
  /** Closes the mobile drawer */
  onClose: () => void
}

const isGroupActive = (group: AdminNavGroup, pathname: string): boolean =>
  group.children.some((child) => pathname.startsWith(child.path))

/**
 * Left navigation for the AAJI Admin panel.
 * Collapsible rail on desktop, slide-in drawer on mobile.
 * Items come from `navConfig.ts`.
 */
const AdminSidebar: React.FC<AdminSidebarProps> = ({
  isCollapsed,
  isMobileOpen,
  onToggleCollapse,
  onExpand,
  onClose,
}) => {
  const { pathname } = useLocation()
  const { t } = useAppTranslation()

  // Groups the user has toggled by hand. A group that holds the current
  // route is always open until the user closes it.
  const [toggled, setToggled] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!isMobileOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isMobileOpen, onClose])

  const isOpen = (group: AdminNavGroup): boolean =>
    toggled[group.labelKey] ?? isGroupActive(group, pathname)

  const handleGroupClick = (group: AdminNavGroup) => {
    if (isCollapsed) {
      onExpand()
      setToggled((prev) => ({ ...prev, [group.labelKey]: true }))
      return
    }
    setToggled((prev) => ({ ...prev, [group.labelKey]: !isOpen(group) }))
  }

  const labelClass = isCollapsed ? 'md:hidden' : ''

  const renderLeaf = (item: AdminNavLeaf, nested = false) => (
    <NavLink
      key={item.path}
      to={item.path}
      title={isCollapsed ? t(item.labelKey) : undefined}
      onClick={onClose}
      className={({ isActive }) =>
        [
          'flex items-center gap-3 rounded-lg py-2 text-sm font-medium transition-colors',
          nested ? 'pl-3 pr-3' : 'px-3',
          isCollapsed ? 'md:justify-center md:px-0' : '',
          isActive
            ? 'bg-primary-50 text-primary-700'
            : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900',
        ].join(' ')
      }
    >
      <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className={`truncate ${labelClass}`}>{t(item.labelKey)}</span>
    </NavLink>
  )

  const renderGroup = (group: AdminNavGroup) => {
    const open = isOpen(group)
    const active = isGroupActive(group, pathname)
    const panelId = `admin-nav-${group.labelKey.replaceAll('.', '-').toLowerCase()}`

    return (
      <div key={group.labelKey}>
        <button
          type="button"
          onClick={() => {
            handleGroupClick(group)
          }}
          aria-expanded={open}
          aria-controls={panelId}
          title={isCollapsed ? t(group.labelKey) : undefined}
          className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-gray-100 hover:text-gray-900 ${
            active ? 'text-primary-700' : 'text-gray-700'
          } ${isCollapsed ? 'md:justify-center md:px-0' : ''}`}
        >
          <group.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className={`flex-1 truncate text-left ${labelClass}`}>
            {t(group.labelKey)}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 transition-transform ${labelClass} ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
        {open && (
          <div
            id={panelId}
            className={`mt-1 ml-4 space-y-1 border-l border-gray-200 pl-2 ${
              isCollapsed ? 'md:hidden' : ''
            }`}
          >
            {group.children.map((child) => renderLeaf(child, true))}
          </div>
        )}
      </div>
    )
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label={t('admin.nav.ariaLabel')}
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform md:static md:z-auto md:translate-x-0 md:transition-[width] ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'md:w-16' : 'md:w-64'}`}
      >
        <div
          className={`flex items-center justify-between border-b border-gray-200 px-4 py-3 ${
            isCollapsed ? 'md:justify-center md:px-0' : ''
          }`}
        >
          <span
            className={`text-xs font-semibold tracking-wider text-gray-500 uppercase ${labelClass}`}
          >
            {t('admin.nav.title')}
          </span>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={
              isCollapsed ? t('admin.nav.expand') : t('admin.nav.collapse')
            }
            className="hidden rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 md:inline-flex"
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-5 w-5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          {/* Mobile close */}
          <button
            type="button"
            onClick={onClose}
            aria-label={t('admin.nav.closeMenu')}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 md:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
          {adminNav.map((item) =>
            isNavGroup(item) ? renderGroup(item) : renderLeaf(item)
          )}
        </nav>
      </aside>
    </>
  )
}

export default AdminSidebar
