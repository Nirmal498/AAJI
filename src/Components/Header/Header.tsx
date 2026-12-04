import { useEffect, useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import type React from 'react'

import { LanguageSwitcher } from '@project/Components/LanguageSwitcher'
import { useAppTranslation } from '@project/i18n'
import { AppPaths } from '@project/Routes/paths'
import { useLogoutMutation } from '@project/Store/Api'
import { selectUserDisplayName, selectUserRole } from '@project/Store/Feature'
import { useAppSelector } from '@project/Store/hooks'

interface HeaderProps {
  onLogout?: () => void
  onLanguageChange?: (lang: string) => void
  onToggle?: () => void
}

const Header: React.FC<HeaderProps> = ({
  onLogout,
  onLanguageChange,
  onToggle,
}) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [logout] = useLogoutMutation()
  const userName = useAppSelector(selectUserDisplayName)
  const userRole = useAppSelector(selectUserRole)

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const displayName = userName || t('common.user') || 'User'
  const isLoggedIn = !!userName

  const handleLogout = async () => {
    try {
      await logout({ refreshToken: '' }).unwrap()
    } catch {
      // Ignore errors — logout should always complete locally
    }
    void navigate(AppPaths.LOGIN, { replace: true })
    onLogout?.()
  }

  const roleLabels: Record<string, string> = {
    AGENT: t('roles.AGENT') || 'Agent',
    COMPANY_PIC: t('roles.COMPANY_PIC') || 'Company PIC',
    ADMIN: t('roles.ADMIN') || 'AAJI Admin',
    FINANCE: t('roles.FINANCE') || 'AAJI Finance',
    LSP_ADMIN: t('roles.LSP_ADMIN') || 'LSP Admin',
    ASSESSOR: t('roles.ASSESSOR') || 'Assessor',
    DIRECTOR: t('roles.DIRECTOR') || 'AAJI Director',
  }

  return (
    <header className="layout__header bg-white border-b border-gray-200 shadow-sm z-10">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left: Brand + toggle */}
        <div className="flex items-center gap-4">
          {onToggle && (
            <button
              className="md:hidden text-gray-600 hover:text-gray-900"
              aria-label="Toggle sidebar"
              onClick={onToggle}
            >
              <svg
                className="w-6 h-6"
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
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-lg">
              A
            </div>
            <span className="font-bold text-gray-900 text-lg tracking-tight">
              AAJI
            </span>
          </div>
        </div>

        {/* Right: User info + actions */}
        <div className="flex items-center gap-4">
          <LanguageSwitcher onChange={onLanguageChange} />

          {isLoggedIn && (
            <>
              <div className="hidden md:block h-8 w-px bg-gray-200" />

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  className="flex items-center gap-3 rounded-md px-2 py-1 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={() => {
                    setMenuOpen((open) => !open)
                  }}
                >
                  <div
                    className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-semibold uppercase"
                    aria-hidden="true"
                  >
                    {(displayName.charAt(0) || 'U').toUpperCase()}
                  </div>
                  <div className="hidden md:flex flex-col leading-tight text-left">
                    <span className="text-sm font-semibold text-gray-900">
                      {displayName}
                    </span>
                    {userRole && (
                      <span className="text-xs text-gray-500">
                        {roleLabels[userRole.toUpperCase()] ?? userRole}
                      </span>
                    )}
                  </div>
                  <svg
                    className={`hidden md:block w-4 h-4 text-gray-500 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-48 rounded-md border border-gray-200 bg-white py-1 shadow-lg z-20"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-red-50 hover:text-red-600"
                      onClick={() => {
                        setMenuOpen(false)
                        void handleLogout()
                      }}
                    >
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                        />
                      </svg>
                      {t('buttons.logout') || 'Logout'}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
