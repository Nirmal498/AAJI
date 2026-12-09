import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import type { LspCertificateListItem } from '@project/Types/Features/lsp'

import CertificateHistoryTable from './CertificateHistoryTable'

interface CertificateHistoryDialogProps {
  /** `null` closes the dialog */
  target: LspCertificateListItem | null
  onClose: () => void
}

/** Certificate history of one certificate, opened from the register. */
const CertificateHistoryDialog: React.FC<CertificateHistoryDialogProps> = ({
  target,
  onClose,
}) => {
  const { t } = useAppTranslation()

  return (
    <Modal
      isOpen={target !== null}
      onClose={onClose}
      title={t('lsp.certificates.history.title')}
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
            {target.certificateNo ?? t('lsp.certificates.notIssued')} -{' '}
            {target.fullName} ({target.agentCode})
          </p>
          <CertificateHistoryTable id={target.id} />
        </div>
      )}
    </Modal>
  )
}

export default CertificateHistoryDialog
