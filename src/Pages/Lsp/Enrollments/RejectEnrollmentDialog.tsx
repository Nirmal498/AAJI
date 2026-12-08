import { useMemo } from 'react'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'
import { z } from 'zod'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import { FormTextarea } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import type { LspEnrollmentListItem } from '@project/Types/Features/lsp'

import { translateError } from '../Schedules/formErrors'

const MAX_REASON_LENGTH = 500
const FORM_ID = 'lsp-reject-enrollment-form'
const KEY = 'lsp.enrollments.rejectDialog'

interface FormValues {
  reason: string
}

interface RejectFormProps {
  target: LspEnrollmentListItem
  onSubmit: (reason: string) => void
}

const RejectForm: React.FC<RejectFormProps> = ({ target, onSubmit }) => {
  const { t } = useAppTranslation()
  const schema = useMemo(
    () =>
      z.object({
        reason: z
          .string()
          .trim()
          .min(1, 'lsp.enrollments.validation.reasonRequired')
          .max(MAX_REASON_LENGTH, 'lsp.enrollments.validation.reasonMax'),
      }),
    []
  )
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: '' },
  })

  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(event) => {
        void handleSubmit((values) => {
          onSubmit(values.reason)
        })(event)
      }}
    >
      <p className="mb-3 text-sm text-gray-700">
        {t(`${KEY}.enrollment`, {
          no: target.enrollmentNo,
          name: target.fullName,
          schedule: target.scheduleCode,
          session: target.sessionName,
        })}
      </p>
      <FormTextarea
        label={`${t(`${KEY}.reason`)} *`}
        rows={4}
        fullWidth
        registration={register('reason')}
        error={translateError(t, errors.reason, { max: MAX_REASON_LENGTH })}
      />
    </form>
  )
}

interface RejectEnrollmentDialogProps {
  /** `null` closes the dialog */
  target: LspEnrollmentListItem | null
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (reason: string) => void
}

/** Reject an enrollment request. The reason is mandatory. */
const RejectEnrollmentDialog: React.FC<RejectEnrollmentDialogProps> = ({
  target,
  isSubmitting,
  onClose,
  onConfirm,
}) => {
  const { t } = useAppTranslation()

  return (
    <Modal
      isOpen={target !== null}
      onClose={isSubmitting ? () => undefined : onClose}
      title={t(`${KEY}.title`)}
      footer={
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
            variant="danger"
            isLoading={isSubmitting}
          >
            {t(`${KEY}.confirm`)}
          </Button>
        </div>
      }
    >
      {target && (
        <RejectForm key={target.id} target={target} onSubmit={onConfirm} />
      )}
    </Modal>
  )
}

export default RejectEnrollmentDialog
