import { useState } from 'react'

import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import { Select } from '@project/Components/Common/Select'
import Textarea from '@project/Components/Common/Textarea'
import { useAppTranslation } from '@project/i18n'
import type { FormTrack, Scheme } from '@project/Types/Features/admin'
import type { CompanyPicAgentApprovalListItem } from '@project/Types/Features/companyPic'
import {
  FORM_TRACK_LABELS,
  SCHEME_LABELS,
  toOptions,
} from '@project/Utils/adminLookups'

import { defaultFormTrack } from './approvalRules'

const KEY = 'companyPic.agentApprovals'

export interface DecisionPayload {
  comment: string
  /** Approval only */
  scheme?: Scheme
  /** Approval only */
  formTrack?: FormTrack
}

interface DecisionDialogProps {
  isOpen: boolean
  candidate: CompanyPicAgentApprovalListItem
  /** Form track already on the record; defaults to the one for the classification */
  initialFormTrack?: FormTrack
  decision: 'APPROVED' | 'REJECTED' | 'RETURNED'
  isLoading: boolean
  onSubmit: (payload: DecisionPayload) => void
  onClose: () => void
}

const DecisionDialog: React.FC<DecisionDialogProps> = ({
  isOpen,
  candidate,
  initialFormTrack,
  decision,
  isLoading,
  onSubmit,
  onClose,
}) => {
  const { t } = useAppTranslation()
  const [comment, setComment] = useState('')
  const [scheme, setScheme] = useState<Scheme | ''>(candidate.scheme ?? '')
  const [formTrack, setFormTrack] = useState<FormTrack>(
    initialFormTrack ?? defaultFormTrack(candidate.classification)
  )

  const isApproval = decision === 'APPROVED'

  const decisionTitle = isApproval
    ? t(`${KEY}.decisionAPPROVED.title`)
    : decision === 'REJECTED'
      ? t(`${KEY}.decisionREJECTED.title`)
      : t(`${KEY}.decisionRETURNED.title`)

  const isInvalid = isApproval ? scheme === '' : !comment.trim()

  const handleSubmit = () => {
    if (isInvalid) {
      return
    }
    onSubmit(
      isApproval && scheme !== '' ? { comment, scheme, formTrack } : { comment }
    )
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={decisionTitle}>
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          {candidate.fullName} ({candidate.agentCode})
        </p>

        {isApproval && (
          <>
            <Select
              label={t('admin.agentApprovals.detail.fields.formTrack')}
              helperText={t(`${KEY}.decisionFormTrackHint`)}
              fullWidth
              options={toOptions(t, FORM_TRACK_LABELS)}
              value={formTrack}
              onChange={(event) => {
                setFormTrack(event.target.value as FormTrack)
              }}
            />
            <Select
              label={t(`${KEY}.decisionSchemeLabel`)}
              fullWidth
              required
              options={[
                { value: '', label: t(`${KEY}.decisionSchemePlaceholder`) },
                ...toOptions(t, SCHEME_LABELS),
              ]}
              value={scheme}
              onChange={(event) => {
                setScheme(event.target.value as Scheme | '')
              }}
            />
          </>
        )}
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
            disabled={isLoading || isInvalid}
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
