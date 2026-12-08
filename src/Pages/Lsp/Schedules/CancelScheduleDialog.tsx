import { useMemo } from 'react'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'
import { z } from 'zod'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import { FormCheckbox, FormTextarea } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'

const MAX_REASON_LENGTH = 500
const FORM_ID = 'lsp-cancel-schedule-form'
const KEY = 'lsp.schedules.cancelDialog'

export interface CancelScheduleTarget {
  id: string
  scheduleCode: string
  name: string
  /** Candidates enrolled across all sessions */
  enrolledCount: number
}

interface FormValues {
  reason: string
  notify: boolean
}

interface CancelFormProps {
  target: CancelScheduleTarget
  onSubmit: (values: FormValues) => void
}

const CancelForm: React.FC<CancelFormProps> = ({ target, onSubmit }) => {
  const { t } = useAppTranslation()
  const schema = useMemo(
    () =>
      z.object({
        reason: z
          .string()
          .trim()
          .min(1, 'lsp.schedules.validation.reasonRequired')
          .max(MAX_REASON_LENGTH, 'lsp.schedules.validation.reasonMax'),
        notify: z.boolean(),
      }),
    []
  )
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: '', notify: true },
  })

  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event)
      }}
    >
      <p className="mb-3 text-sm text-gray-700">
        {t(`${KEY}.schedule`, {
          code: target.scheduleCode,
          name: target.name,
        })}
      </p>
      {target.enrolledCount > 0 && (
        <p
          role="status"
          className="mb-3 rounded-lg border border-warning-200 bg-warning-50 p-3 text-sm text-warning-800"
        >
          {t(`${KEY}.enrolledWarning`, { count: target.enrolledCount })}
        </p>
      )}
      <FormTextarea
        label={`${t(`${KEY}.reason`)} *`}
        rows={4}
        fullWidth
        registration={register('reason')}
        error={
          errors.reason?.message
            ? {
                ...errors.reason,
                message: t(errors.reason.message, { max: MAX_REASON_LENGTH }),
              }
            : undefined
        }
      />
      <FormCheckbox
        label={t(`${KEY}.notify`)}
        registration={register('notify')}
      />
    </form>
  )
}

interface CancelScheduleDialogProps {
  /** `null` closes the dialog */
  target: CancelScheduleTarget | null
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (reason: string, notify: boolean) => void
}

/** Cancel a schedule. The reason is mandatory. */
const CancelScheduleDialog: React.FC<CancelScheduleDialogProps> = ({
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
            {t(`${KEY}.keep`)}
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
        <CancelForm
          key={target.id}
          target={target}
          onSubmit={(values) => {
            onConfirm(values.reason, values.notify)
          }}
        />
      )}
    </Modal>
  )
}

export default CancelScheduleDialog
