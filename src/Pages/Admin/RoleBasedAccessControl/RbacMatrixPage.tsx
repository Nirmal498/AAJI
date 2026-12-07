import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  useGetRbacMatrixQuery,
  useToggleRbacGrantMutation,
} from '@project/Store/Api/systemAdmin.api'
import type { SystemRoleCode } from '@project/Types/Features/systemAdmin'
import { showErrorToast } from '@project/Utils/notificationPopup'

const KEY = 'admin.rbac'
const SKELETON_ROWS = 8

/**
 * Permission-by-role matrix. Rows are permissions, columns are the seven
 * roles. A toggle is applied at once and kept in memory only.
 */
const RbacMatrixPage: React.FC = () => {
  const { t } = useAppTranslation()
  const { data, isLoading, isError, error, refetch } = useGetRbacMatrixQuery()
  const [toggleGrant] = useToggleRbacGrantMutation()

  const handleToggle = async (
    permissionId: string,
    role: SystemRoleCode,
    granted: boolean
  ) => {
    try {
      await toggleGrant({ permissionId, role, granted }).unwrap()
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, `${KEY}.errors.update`))
    }
  }

  let body: React.ReactNode
  if (isError) {
    body = (
      <div
        role="alert"
        className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
      >
        <p>{getErrorMessage(t, error, `${KEY}.errors.load`)}</p>
        <Button
          className="mt-3"
          size="sm"
          variant="danger"
          onClick={() => {
            void refetch()
          }}
        >
          {t('admin.common.retry')}
        </Button>
      </div>
    )
  } else if (isLoading || !data) {
    body = (
      <div className="space-y-2" aria-busy="true">
        {Array.from({ length: SKELETON_ROWS }, (_, index) => (
          <div
            key={index}
            className="h-10 animate-pulse rounded-lg bg-gray-100"
          />
        ))}
      </div>
    )
  } else if (data.permissions.length === 0) {
    body = (
      <p className="rounded-lg border border-gray-200 bg-white p-6 text-center text-sm text-gray-600">
        {t(`${KEY}.emptyMessage`)}
      </p>
    )
  } else {
    body = (
      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm" style={{ minWidth: 960 }}>
          <thead className="border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-600">
            <tr>
              <th scope="col" className="px-4 py-3">
                {t(`${KEY}.permission`)}
              </th>
              <th scope="col" className="px-4 py-3">
                {t(`${KEY}.module`)}
              </th>
              {data.roles.map((role) => (
                <th key={role} scope="col" className="px-3 py-3 text-center">
                  {t(`roles.${role}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.permissions.map((permission) => {
              const granted = data.grants[permission.id] ?? []
              return (
                <tr key={permission.id} className="hover:bg-gray-50">
                  <th scope="row" className="px-4 py-2.5 font-normal">
                    <span className="block font-medium text-gray-900">
                      {permission.name}
                    </span>
                    <span className="font-mono text-xs text-gray-500">
                      {permission.code}
                    </span>
                  </th>
                  <td className="px-4 py-2.5 text-gray-700">
                    {permission.module}
                  </td>
                  {data.roles.map((role) => (
                    <td key={role} className="px-3 py-2.5 text-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 cursor-pointer rounded border-gray-300 text-primary-600 focus:ring-1 focus:ring-primary-500"
                        checked={granted.includes(role)}
                        aria-label={t(`${KEY}.toggleLabel`, {
                          role: t(`roles.${role}`),
                          permission: permission.name,
                        })}
                        onChange={(event) => {
                          void handleToggle(
                            permission.id,
                            role,
                            event.target.checked
                          )
                        }}
                      />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
      />
      {body}
    </div>
  )
}

export default RbacMatrixPage
