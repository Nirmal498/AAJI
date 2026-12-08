import { type ReactNode, useCallback, useState } from 'react'

import Header from '@project/Components/Header'
import LspSidebar from '@project/Components/Lsp/LspSidebar'

interface LspLayoutProps {
  children: ReactNode
}

/**
 * LSP Admin layout: top header + collapsible sidebar + scrolling content area.
 * Used for LSP_ADMIN role.
 *
 * - Desktop: sidebar collapses to an icon rail.
 * - Mobile: sidebar is a drawer opened from the header menu button.
 */
const LspLayout: React.FC<LspLayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const closeMobile = useCallback(() => {
    setIsMobileOpen(false)
  }, [])

  return (
    <div className="layout layout--lsp flex h-screen flex-col bg-gray-50">
      <Header
        onToggle={() => {
          setIsMobileOpen((prev) => !prev)
        }}
      />

      <div className="layout__body flex min-h-0 flex-1">
        <LspSidebar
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

export default LspLayout
