import { useEffect } from 'react'

import { NavLink } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import { financeNav } from '@project/Routes/financeNavConfig'

interface FinanceSidebarProps {
  /** Desktop: icon-only rail */
  isCollapsed: boolean
  /** Mobile: drawer is open */
  isMobileOpen: boolean
  onToggleCollapse: () => void
  /** Closes the mobile drawer */
  onClose: () => void
}

/**
 * Left navigation for the AAJI Finance panel.
 * Collapsible rail on desktop, slide-in drawer on mobile.
 * Items come from `financeNavConfig.ts`.
 */
const FinanceSidebar: React.FC<FinanceSidebarProps> = ({
  isCollapsed,
  isMobileOpen,
  onToggleCollapse,
  onClose,
}) => {
  const { t } = useAppTranslation()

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

  const labelClass = isCollapsed ? 'md:hidden' : ''

  const renderLeaf = (item: (typeof financeNav)[0]) => (
    <NavLink
      key={item.path}
      to={item.path}
      title={isCollapsed ? t(item.labelKey) : undefined}
      onClick={onClose}
      className={({ isActive }) =>
        [
          'flex items-center gap-3 rounded-lg py-2 text-sm font-medium transition-colors',
          'px-3',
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
        aria-label={t('finance.nav.ariaLabel')}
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
            {t('finance.nav.title')}
          </span>

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={
              isCollapsed ? t('finance.nav.expand') : t('finance.nav.collapse')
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
            aria-label={t('finance.nav.closeMenu')}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700 md:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
          {financeNav.map((item) => renderLeaf(item))}
        </nav>
      </aside>
    </>
  )
}

export default FinanceSidebar
