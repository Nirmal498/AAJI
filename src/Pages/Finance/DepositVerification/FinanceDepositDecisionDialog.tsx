import { useMemo } from 'react'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'
import { z } from 'zod'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import Textarea from '@project/Components/Common/Textarea'
import { useAppTranslation } from '@project/i18n'
import type {
  DepositDecision,
  DepositTransactionListItem,
} from '@project/Types/Features/finance'
import { money } from '@project/Utils/financeLookups'

const MAX_REMARK_LENGTH = 500
const FORM_ID = 'finance-deposit-decision-form'
const KEY = 'finance.depositVerification.dialog'

// Zod messages are i18n keys, translated where the error is displayed
const REQUIRED_KEY = 'finance.validation.remarkRequired'
const MAX_KEY = 'finance.validation.remarkMax'

interface FormValues {
  comment: string
}

interface DecisionFormProps {
  decision: DepositDecision
  deposit: DepositTransactionListItem
  onSubmit: (comment: string) => void
}

const DecisionForm: React.FC<DecisionFormProps> = ({
  decision,
  deposit,
  onSubmit,
}) => {
  const { t } = useAppTranslation()
  const required = decision === 'RETURNED'
  const schema = useMemo(
    () =>
      z.object({
        comment: required
          ? z
              .string()
              .trim()
              .min(1, REQUIRED_KEY)
              .max(MAX_REMARK_LENGTH, MAX_KEY)
          : z.string().trim().max(MAX_REMARK_LENGTH, MAX_KEY),
      }),
    [required]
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
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg bg-gray-50 p-3 text-sm">
        <dt className="text-gray-500">{t(`${KEY}.company`)}</dt>
        <dd className="font-medium text-gray-900">{deposit.companyName}</dd>
        <dt className="text-gray-500">{t(`${KEY}.amount`)}</dt>
        <dd className="font-medium text-gray-900">{money(deposit.amount)}</dd>
        <dt className="text-gray-500">{t(`${KEY}.bankReference`)}</dt>
        <dd className="font-mono text-gray-900">{deposit.bankReference}</dd>
      </dl>
      <p className="text-sm text-gray-700">{t(`${KEY}.${decision}.text`)}</p>
      <Textarea
        label={t(`${KEY}.${decision}.commentLabel`)}
        rows={4}
        autoFocus
        fullWidth
        {...register('comment')}
        error={
          errors.comment?.message
            ? t(errors.comment.message, { max: MAX_REMARK_LENGTH })
            : undefined
        }
      />
    </form>
  )
}

interface FinanceDepositDecisionDialogProps {
  /** `null` closes the dialog */
  decision: DepositDecision | null
  deposit: DepositTransactionListItem | null
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (decision: DepositDecision, comment: string) => void
}

/** Approve or return a top-up. Returning needs a remark for the Company PIC. */
const FinanceDepositDecisionDialog: React.FC<
  FinanceDepositDecisionDialogProps
> = ({ decision, deposit, isSubmitting, onClose, onConfirm }) => {
  const { t } = useAppTranslation()
  const open = decision !== null && deposit !== null

  return (
    <Modal
      isOpen={open}
      onClose={isSubmitting ? () => undefined : onClose}
      title={decision ? t(`${KEY}.${decision}.title`) : ''}
      footer={
        open && (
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
              type="submit"
              form={FORM_ID}
              variant={decision === 'APPROVED' ? 'success' : 'danger'}
              isLoading={isSubmitting}
            >
              {t(`${KEY}.${decision}.confirm`)}
            </Button>
          </div>
        )
      }
    >
      {open && (
        <DecisionForm
          key={`${deposit.id}-${decision}`}
          decision={decision}
          deposit={deposit}
          onSubmit={(comment) => {
            onConfirm(decision, comment)
          }}
        />
      )}
    </Modal>
  )
}

export default FinanceDepositDecisionDialog
