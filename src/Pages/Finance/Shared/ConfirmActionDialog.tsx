import type { ReactNode } from 'react'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'

interface ConfirmActionDialogProps {
  isOpen: boolean
  title: string
  children: ReactNode
  confirmLabel: string
  variant?: 'primary' | 'success' | 'danger'
  isSubmitting: boolean
  onClose: () => void
  onConfirm: () => void
}

/** Yes/no confirmation before a Finance action that cannot be undone. */
const ConfirmActionDialog: React.FC<ConfirmActionDialogProps> = ({
  isOpen,
  title,
  children,
  confirmLabel,
  variant = 'primary',
  isSubmitting,
  onClose,
  onConfirm,
}) => {
  const { t } = useAppTranslation()
  return (
    <Modal
      isOpen={isOpen}
      onClose={isSubmitting ? () => undefined : onClose}
      title={title}
      footer={
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            isDisabled={isSubmitting}
          >
            {t('finance.common.cancel')}
          </Button>
          <Button
            type="button"
            variant={variant}
            isLoading={isSubmitting}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    >
      <div className="space-y-2 text-sm text-gray-700">{children}</div>
    </Modal>
  )
}

export default ConfirmActionDialog
