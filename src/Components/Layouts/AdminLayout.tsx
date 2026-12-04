import { type ReactNode, useEffect, useState } from 'react'

import Header from '@project/Components/Header'
import Sidebar from '@project/Components/Sidebar'

interface AdminLayoutProps {
  children: ReactNode
}

/**
 * Admin layout: persistent sidebar + top header + content area.
 * Used for AAJI Admin and AAJI Director roles.
 * Sidebar collapses on mobile and can be toggled.
 */
const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => {
      window.removeEventListener('resize', checkMobile)
    }
  }, [])

  // On mobile, fully hide sidebar when collapsed
  const sidebarHidden = isMobile && isCollapsed

  return (
    <div className="layout layout--admin bg-gray-100 min-h-screen">
      {/* Top Header */}
      <Header
        onToggle={() => {
          setIsCollapsed((prev) => !prev)
        }}
      />

      <div className="layout__body flex h-[calc(100vh-72px)] overflow-hidden">
        {/* Sidebar */}
        {!sidebarHidden && (
          <Sidebar
            isCollapsed={isCollapsed}
            onToggle={() => {
              setIsCollapsed((prev) => !prev)
            }}
          />
        )}

        {/* Main content */}
        <main
          className={`layout__content flex-1 overflow-y-auto bg-gray-50 p-6 ${
            sidebarHidden ? 'pl-0' : ''
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
