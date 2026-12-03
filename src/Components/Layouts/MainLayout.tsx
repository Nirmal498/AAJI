import type React from 'react'
import type { ReactNode } from 'react'

import Footer from '@project/Components/Footer'
import Header from '@project/Components/Header'

interface MainLayoutProps {
  children: ReactNode
}

/**
 * Standard layout for authenticated regular users.
 * Top navigation header + content area + footer.
 */
const MainLayout: React.FC<MainLayoutProps> = ({ children }) => (
  <div className="layout layout--main">
    <Header />
    <main className="layout__content">{children}</main>
    <Footer />
  </div>
)

export default MainLayout
