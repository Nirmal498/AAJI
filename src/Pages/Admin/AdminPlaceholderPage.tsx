import { useLocation } from 'react-router-dom'
import { Construction } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Features/Admin/components/PageHeader'
import { adminNavLeaves } from '@project/Features/Admin/navConfig'
import { useAppTranslation } from '@project/i18n'

/**
 * Stand-in for admin screens that are not built yet.
 * The title comes from the nav config entry that matches the URL.
 */
const AdminPlaceholderPage: React.FC = () => {
  const { pathname } = useLocation()
  const { t } = useAppTranslation()
  const item = adminNavLeaves.find((leaf) => leaf.path === pathname)

  return (
    <div>
      <PageHeader
        title={item ? t(item.labelKey) : t('admin.placeholder.title')}
      />
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-gray-300 bg-white px-4 py-16 text-center">
        <Construction className="h-10 w-10 text-gray-300" aria-hidden="true" />
        <p className="text-sm font-medium text-gray-900">
          {t('admin.placeholder.notInIteration')}
        </p>
        {item && (
          <p className="text-sm text-gray-600">
            {t('admin.placeholder.sowSource', { module: item.sowModule })}
          </p>
        )}
      </div>
    </div>
  )
}

export default AdminPlaceholderPage
