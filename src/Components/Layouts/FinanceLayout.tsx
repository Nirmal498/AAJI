import { type ReactNode, useCallback, useState } from 'react'

import FinanceSidebar from '@project/Components/Finance/FinanceSidebar'
import Header from '@project/Components/Header'

interface FinanceLayoutProps {
  children: ReactNode
}

/**
 * Finance layout: top header + collapsible sidebar + scrolling content area.
 * Used for FINANCE role (SOW Module 5).
 *
 * - Desktop: sidebar collapses to an icon rail.
 * - Mobile: sidebar is a drawer opened from the header menu button.
 */
const FinanceLayout: React.FC<FinanceLayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const closeMobile = useCallback(() => {
    setIsMobileOpen(false)
  }, [])

  return (
    <div className="layout layout--finance flex h-screen flex-col bg-gray-50">
      <Header
        onToggle={() => {
          setIsMobileOpen((prev) => !prev)
        }}
      />

      <div className="layout__body flex min-h-0 flex-1">
        <FinanceSidebar
          isCollapsed={isCollapsed}
          isMobileOpen={isMobileOpen}
          onToggleCollapse={() => {
            setIsCollapsed((prev) => !prev)
          }}
          onClose={closeMobile}
        />

        <main className="layout__content min-w-0 flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

export default FinanceLayout
