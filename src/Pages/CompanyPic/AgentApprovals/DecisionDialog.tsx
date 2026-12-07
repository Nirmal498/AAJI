import { useState } from 'react'

import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import Textarea from '@project/Components/Common/Textarea'
import { useAppTranslation } from '@project/i18n'
import type { CompanyPicAgentApprovalListItem } from '@project/Types/Features/companyPic'

const KEY = 'companyPic.agentApprovals'

interface DecisionDialogProps {
  isOpen: boolean
  candidate: CompanyPicAgentApprovalListItem
  decision: 'APPROVED' | 'REJECTED' | 'RETURNED'
  isLoading: boolean
  onSubmit: (comment: string) => void
  onClose: () => void
}

const DecisionDialog: React.FC<DecisionDialogProps> = ({
  isOpen,
  candidate,
  decision,
  isLoading,
  onSubmit,
  onClose,
}) => {
  const { t } = useAppTranslation()
  const [comment, setComment] = useState('')

  const isApproval = decision === 'APPROVED'

  const decisionTitle = isApproval
    ? t(`${KEY}.decisionAPPROVED.title`)
    : decision === 'REJECTED'
      ? t(`${KEY}.decisionREJECTED.title`)
      : t(`${KEY}.decisionRETURNED.title`)

  const handleSubmit = () => {
    if (!isApproval && !comment.trim()) {
      return
    }
    onSubmit(comment)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={decisionTitle}>
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          {candidate.fullName} ({candidate.agentCode})
        </p>

        {!isApproval && (
          <Textarea
            label={t(`${KEY}.decisionCommentLabel`)}
            placeholder={t(`${KEY}.decisionCommentPlaceholder`)}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value)
            }}
            rows={4}
            required
          />
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button onClick={onClose} disabled={isLoading}>
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading || (!isApproval && !comment.trim())}
            isLoading={isLoading}
          >
            {decisionTitle}
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export default DecisionDialog
