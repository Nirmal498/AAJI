import { Outlet } from 'react-router-dom'
import type React from 'react'

import AdminLayout from '@project/Components/Layouts/AdminLayout'
import CompanyPicLayout from '@project/Components/Layouts/CompanyPicLayout'
import FinanceLayout from '@project/Components/Layouts/FinanceLayout'
import LspLayout from '@project/Components/Layouts/LspLayout'
import MainLayout from '@project/Components/Layouts/MainLayout'
import type { RouteConfig } from '@project/Types/Features/routes'

interface LayoutRendererProps {
  layout: RouteConfig['layout']
}

/**
 * Resolves the layout key from route config to the actual layout component.
 * Keeps AppRoutes clean — no layout logic leaks into the route tree.
 */
const LayoutRenderer = ({
  layout,
}: LayoutRendererProps): React.ReactElement => {
  switch (layout) {
    case 'admin':
      return (
        <AdminLayout>
          <Outlet />
        </AdminLayout>
      )
    case 'companyPic':
      return (
        <CompanyPicLayout>
          <Outlet />
        </CompanyPicLayout>
      )
    case 'lsp':
      return (
        <LspLayout>
          <Outlet />
        </LspLayout>
      )
    case 'finance':
      return (
        <FinanceLayout>
          <Outlet />
        </FinanceLayout>
      )
    case 'main':
      return (
        <MainLayout>
          <Outlet />
        </MainLayout>
      )
    case 'none':
    default:
      return <Outlet />
  }
}

export default LayoutRenderer
