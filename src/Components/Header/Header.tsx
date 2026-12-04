import { useNavigate } from 'react-router-dom'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'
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
  const { t, currentLanguage, changeLanguage } = useAppTranslation()
  const navigate = useNavigate()
  const [logout] = useLogoutMutation()
  const userName = useAppSelector(selectUserDisplayName)
  const userRole = useAppSelector(selectUserRole)

  const handleLogout = async () => {
    try {
      await logout({ refreshToken: '' }).unwrap()
    } catch {
      // Ignore errors — logout should always complete locally
    }
    void navigate(AppPaths.LOGIN, { replace: true })
    onLogout?.()
  }

  const handleLanguageToggle = () => {
    const nextLang: 'en' | 'id' = currentLanguage === 'en' ? 'id' : 'en'
    void changeLanguage(nextLang)
    onLanguageChange?.(nextLang)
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
          <div className="hidden md:flex items-center gap-3 text-sm text-gray-600">
            <span>{userName || t('common.user') || 'User'}</span>
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
              {userRole ? roleLabels[userRole] : userRole}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={handleLanguageToggle}
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              aria-label="Switch language"
            >
              {currentLanguage === 'en' ? 'ID' : 'EN'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => void handleLogout()}
              className="text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              {t('buttons.logout') || 'Logout'}
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
