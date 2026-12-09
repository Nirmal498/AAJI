import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import type { LspAplVerificationListItem } from '@project/Types/Features/lsp'

import AplHistoryTable from './AplHistoryTable'

const KEY = 'lsp.aplVerifications.history'

interface AplHistoryDialogProps {
  /** `null` closes the dialog */
  target: LspAplVerificationListItem | null
  onClose: () => void
}

/** Verification history of one submission, opened from the queue. */
const AplHistoryDialog: React.FC<AplHistoryDialogProps> = ({
  target,
  onClose,
}) => {
  const { t } = useAppTranslation()

  return (
    <Modal
      isOpen={target !== null}
      onClose={onClose}
      title={t(`${KEY}.title`)}
      size="4xl"
      footer={
        <div className="flex justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t('admin.common.close')}
          </Button>
        </div>
      }
    >
      {target && (
        <div>
          <p className="mb-3 text-sm text-gray-700">
            {target.submissionNo} - {target.fullName} ({target.agentCode})
          </p>
          <AplHistoryTable id={target.id} />
        </div>
      )}
    </Modal>
  )
}

export default AplHistoryDialog
