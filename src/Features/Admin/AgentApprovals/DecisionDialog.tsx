import { useMemo } from 'react'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'
import { z } from 'zod'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import Textarea from '@project/Components/Common/Textarea'
import type { AdminDecision } from '@project/Features/Admin/types'
import { useAppTranslation } from '@project/i18n'

const MAX_COMMENT_LENGTH = 500
const FORM_ID = 'agent-approval-decision-form'

interface DecisionCopy {
  /** i18n key prefix: `admin.agentApprovals.dialog.<decision>` */
  keyPrefix: string
  variant: 'success' | 'danger' | 'warning'
  required: boolean
}

const COPY: Record<AdminDecision, DecisionCopy> = {
  APPROVED: {
    keyPrefix: 'admin.agentApprovals.dialog.APPROVED',
    variant: 'success',
    required: false,
  },
  REJECTED: {
    keyPrefix: 'admin.agentApprovals.dialog.REJECTED',
    variant: 'danger',
    required: true,
  },
  RETURNED: {
    keyPrefix: 'admin.agentApprovals.dialog.RETURNED',
    variant: 'warning',
    required: true,
  },
}

// Zod messages are i18n keys, translated where the error is displayed.
const REQUIRED_KEY = 'admin.validation.commentRequired'
const MAX_KEY = 'admin.validation.commentMax'

interface FormValues {
  comment: string
}

interface DecisionFormProps {
  decision: AdminDecision
  agentName: string
  onSubmit: (comment: string) => void
}

const DecisionForm: React.FC<DecisionFormProps> = ({
  decision,
  agentName,
  onSubmit,
}) => {
  const { t } = useAppTranslation()
  const copy = COPY[decision]

  const schema = useMemo(
    () =>
      z.object({
        comment: copy.required
          ? z
              .string()
              .trim()
              .min(1, REQUIRED_KEY)
              .max(MAX_COMMENT_LENGTH, MAX_KEY)
          : z.string().trim().max(MAX_COMMENT_LENGTH, MAX_KEY),
      }),
    [copy.required]
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { comment: '' },
  })

  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(event) => {
        void handleSubmit((values) => {
          onSubmit(values.comment)
        })(event)
      }}
      className="space-y-3"
    >
      <p className="text-sm text-gray-700">
        {t('admin.agentApprovals.dialog.agent', { name: agentName })}
      </p>
      <Textarea
        label={t(`${copy.keyPrefix}.commentLabel`)}
        rows={4}
        autoFocus
        fullWidth
        {...register('comment')}
        error={
          errors.comment?.message
            ? t(errors.comment.message, { max: MAX_COMMENT_LENGTH })
            : undefined
        }
      />
    </form>
  )
}

interface DecisionDialogProps {
  /** `null` closes the dialog */
  decision: AdminDecision | null
  agentName: string
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (decision: AdminDecision, comment: string) => void
}

/** Approve, reject or return dialog. Reject and return need a comment. */
const DecisionDialog: React.FC<DecisionDialogProps> = ({
  decision,
  agentName,
  isSubmitting,
  onClose,
  onConfirm,
}) => {
  const { t } = useAppTranslation()
  const copy = decision ? COPY[decision] : null

  return (
    <Modal
      isOpen={decision !== null}
      onClose={isSubmitting ? () => undefined : onClose}
      title={copy ? t(`${copy.keyPrefix}.title`) : ''}
      footer={
        copy && (
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              isDisabled={isSubmitting}
            >
              {t('admin.common.cancel')}
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              variant={copy.variant}
              isLoading={isSubmitting}
            >
              {t(`${copy.keyPrefix}.confirm`)}
            </Button>
          </div>
        )
      }
    >
      {decision && (
        <DecisionForm
          key={decision}
          decision={decision}
          agentName={agentName}
          onSubmit={(comment) => {
            onConfirm(decision, comment)
          }}
        />
      )}
    </Modal>
  )
}

export default DecisionDialog
