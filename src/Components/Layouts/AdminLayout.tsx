import type React from 'react'
import type { ReactNode } from 'react'

import Header from '@project/Components/Header'

interface AdminLayoutProps {
  children: ReactNode
}

/**
 * Admin layout: persistent sidebar + top header + content area.
 * Used for admin and super_admin roles.
 */
const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => (
  <div className="layout layout--admin">
    <Header />
    <div className="layout__body">
      <aside className="layout__sidebar">
        {/* Sidebar nav rendered here — driven by the route config */}
      </aside>
      <main className="layout__content">{children}</main>
    </div>
  </div>
)

export default AdminLayout
