import { type ReactNode, useCallback, useState } from 'react'

import AdminSidebar from '@project/Components/Admin/AdminSidebar'
import Header from '@project/Components/Header'

interface AdminLayoutProps {
  children: ReactNode
}

/**
 * Admin layout: top header + collapsible sidebar + scrolling content area.
 * Used for AAJI Admin and AAJI Director roles.
 *
 * - Desktop: sidebar collapses to an icon rail.
 * - Mobile: sidebar is a drawer opened from the header menu button.
 */
const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const closeMobile = useCallback(() => {
    setIsMobileOpen(false)
  }, [])

  return (
    <div className="layout layout--admin flex h-screen flex-col bg-gray-50">
      <Header
        onToggle={() => {
          setIsMobileOpen((prev) => !prev)
        }}
      />

      <div className="layout__body flex min-h-0 flex-1">
        <AdminSidebar
          isCollapsed={isCollapsed}
          isMobileOpen={isMobileOpen}
          onToggleCollapse={() => {
            setIsCollapsed((prev) => !prev)
          }}
          onExpand={() => {
            setIsCollapsed(false)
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

export default AdminLayout
