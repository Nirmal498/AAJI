import { Loader } from 'lucide-react'
import type React from 'react'

import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import { useGetCompanyPicAgentApprovalHistoryQuery } from '@project/Store/Api/companyPic.api'
import type { CompanyPicAgentApprovalListItem } from '@project/Types/Features/companyPic'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'

const KEY = 'companyPic.agentApprovals'

interface HistoryDialogProps {
  isOpen: boolean
  candidate: CompanyPicAgentApprovalListItem
  onClose: () => void
}

const HistoryDialog: React.FC<HistoryDialogProps> = ({
  isOpen,
  candidate,
  onClose,
}) => {
  const { t } = useAppTranslation()
  const { data: history, isLoading } =
    useGetCompanyPicAgentApprovalHistoryQuery(candidate.id, { skip: !isOpen })

  const getActionLabel = (action: string): string => {
    const key = `${KEY}.history.action.${action.toLowerCase()}`
    return t(key)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t(`${KEY}.history.title`)}>
      <div>
        <p className="mb-4 text-sm text-gray-600">
          {candidate.fullName} ({candidate.agentCode})
        </p>

        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader className="h-6 w-6 animate-spin text-primary-600" />
            </div>
          ) : history && history.length > 0 ? (
            <div className="space-y-4">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="border-l-4 border-primary-300 bg-gray-50 p-4"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {getActionLabel(item.action)}
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        {t(`${KEY}.history.by`)} {item.performedBy}
                      </p>
                      {item.comment && (
                        <p className="mt-2 text-sm italic text-gray-700">
                          &quot;{item.comment}&quot;
                        </p>
                      )}
                    </div>
                    <time className="text-xs text-gray-500">
                      {formatDisplayDateTime(item.date)}
                    </time>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-center text-sm text-gray-500">
              {t(`${KEY}.history.empty`)}
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default HistoryDialog
