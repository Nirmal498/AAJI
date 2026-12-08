import { useMemo } from 'react'

import { Controller, type FieldError, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type React from 'react'
import { z } from 'zod'

import { Button } from '@project/Components/Common/Button'
import Loader from '@project/Components/Common/Loader'
import { Modal } from '@project/Components/Common/Modal'
import {
  FormCheckbox,
  FormInput,
  FormRadio,
  FormSelect,
  FormTextarea,
} from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import {
  useGetAssessorBookingsQuery,
  useGetScheduleQuery,
} from '@project/Store/Api/lsp.api'
import type {
  LspSchedule,
  LspSessionMode,
  RescheduleLspSessionArgs,
} from '@project/Types/Features/lsp'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import { LSP_SESSION_MODE_LABELS, lspOptions } from '@project/Utils/lspLookups'

import CenterSelect from './CenterSelect'
import { translateError } from './formErrors'
import { findDoubleBookings, isEndAfterStart, todayIso } from './scheduleRules'
import { useScheduleLookups } from './useScheduleLookups'
import ZoomMeetingInfo from './ZoomMeetingInfo'

const MAX_REASON_LENGTH = 500
const FORM_ID = 'lsp-reschedule-form'
const KEY = 'lsp.schedules.rescheduleDialog'
const V = 'lsp.schedules.validation'

interface FormValues {
  sessionId: string
  newDate: string
  newStartTime: string
  newEndTime: string
  newMode: LspSessionMode
  newCenterId: string
  reason: string
  notify: boolean
}

const valuesOf = (
  schedule: LspSchedule,
  sessionId: string
): Omit<FormValues, 'reason' | 'notify'> => {
  const session =
    schedule.sessions.find((item) => item.id === sessionId) ??
    schedule.sessions[0]
  return {
    sessionId: session?.id ?? '',
    newDate: session?.date ?? '',
    newStartTime: session?.startTime ?? '',
    newEndTime: session?.endTime ?? '',
    newMode: session?.mode ?? 'OFFLINE',
    newCenterId: session?.centerId ?? '',
  }
}

const schema = z
  .object({
    sessionId: z.string().min(1, `${V}.sessionSelect`),
    newDate: z.string().min(1, `${V}.dateRequired`),
    newStartTime: z.string().min(1, `${V}.startTimeRequired`),
    newEndTime: z.string().min(1, `${V}.endTimeRequired`),
    newMode: z.enum(['ONLINE', 'OFFLINE']),
    newCenterId: z.string(),
    reason: z
      .string()
      .trim()
      .min(1, `${V}.reasonRequired`)
      .max(MAX_REASON_LENGTH, `${V}.reasonMax`),
    notify: z.boolean(),
  })
  .superRefine(
    (values, ctx) => {
      const add = (path: keyof FormValues, message: string) => {
        ctx.addIssue({ code: 'custom', path: [path], message })
      }
      if (values.newDate && values.newDate < todayIso()) {
        add('newDate', `${V}.datePast`)
      }
      if (
        values.newStartTime &&
        values.newEndTime &&
        !isEndAfterStart(values.newStartTime, values.newEndTime)
      ) {
        add('newEndTime', `${V}.endBeforeStart`)
      }
      if (values.newMode === 'OFFLINE' && !values.newCenterId) {
        add('newCenterId', `${V}.centerRequired`)
      }
    },
    { when: () => true }
  )

interface RescheduleFormProps {
  schedule: LspSchedule
  initialSessionId: string
  onSubmit: (args: Omit<RescheduleLspSessionArgs, 'scheduleId'>) => void
}

const RescheduleForm: React.FC<RescheduleFormProps> = ({
  schedule,
  initialSessionId,
  onSubmit,
}) => {
  const { t } = useAppTranslation()
  const lookups = useScheduleLookups()
  const { data: bookings = [] } = useGetAssessorBookingsQuery()

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      ...valuesOf(schedule, initialSessionId),
      reason: '',
      notify: true,
    },
    mode: 'onTouched',
  })

  const [sessionId, newMode, notify, newDate, newStartTime, newEndTime] =
    useWatch({
      control,
      name: [
        'sessionId',
        'newMode',
        'notify',
        'newDate',
        'newStartTime',
        'newEndTime',
      ],
    })
  const session = schedule.sessions.find((item) => item.id === sessionId)

  const clash = useMemo(
    () =>
      session && newDate && newStartTime && newEndTime
        ? findDoubleBookings(
            { date: newDate, startTime: newStartTime, endTime: newEndTime },
            session.assessorIds,
            bookings,
            (booking) =>
              booking.scheduleId === schedule.id &&
              booking.sessionId === session.id
          )
        : [],
    [session, newDate, newStartTime, newEndTime, bookings, schedule.id]
  )

  const msg = (error: FieldError | undefined) =>
    translateError(t, error, { max: MAX_REASON_LENGTH })

  return (
    <form
      id={FORM_ID}
      noValidate
      onSubmit={(event) => {
        if (clash.length > 0) {
          event.preventDefault()
          return
        }
        void handleSubmit((values) => {
          onSubmit({
            sessionId: values.sessionId,
            newDate: values.newDate,
            newStartTime: values.newStartTime,
            newEndTime: values.newEndTime,
            newMode: values.newMode,
            newCenterId:
              values.newMode === 'OFFLINE' ? values.newCenterId : null,
            reason: values.reason,
            notify: values.notify,
          })
        })(event)
      }}
    >
      <FormSelect
        label={`${t(`${KEY}.session`)} *`}
        registration={register('sessionId', {
          onChange: (event: { target: { value: string } }) => {
            reset({
              ...valuesOf(schedule, event.target.value),
              reason: '',
              notify: true,
            })
          },
        })}
        error={msg(errors.sessionId)}
        options={schedule.sessions.map((item) => ({
          value: item.id,
          label: `${item.name} (${formatDisplayDate(item.date)}, ${item.startTime}-${item.endTime})`,
        }))}
        fullWidth
      />
      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-3">
        <FormInput
          label={`${t(`${KEY}.newDate`)} *`}
          type="date"
          registration={register('newDate')}
          error={msg(errors.newDate)}
          fullWidth
        />
        <FormInput
          label={`${t(`${KEY}.newStartTime`)} *`}
          type="time"
          registration={register('newStartTime')}
          error={msg(errors.newStartTime)}
          fullWidth
        />
        <FormInput
          label={`${t(`${KEY}.newEndTime`)} *`}
          type="time"
          registration={register('newEndTime')}
          error={msg(errors.newEndTime)}
          fullWidth
        />
      </div>
      <FormRadio
        label={`${t(`${KEY}.newMode`)} *`}
        registration={register('newMode')}
        options={lspOptions(t, LSP_SESSION_MODE_LABELS)}
      />
      {newMode === 'OFFLINE' ? (
        <Controller
          control={control}
          name="newCenterId"
          render={({ field }) => (
            <CenterSelect
              id="reschedule-center"
              label={`${t(`${KEY}.newCenter`)} *`}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              buttonRef={field.ref}
              errorKey={errors.newCenterId?.message}
            />
          )}
        />
      ) : (
        // Same meeting, new time; or a new meeting if the session was offline
        <ZoomMeetingInfo
          meeting={session?.mode === 'ONLINE' ? session.meeting : null}
          pending={schedule.status === 'DRAFT' ? 'onPublish' : 'onSave'}
        />
      )}
      {clash.length > 0 && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-danger-200 bg-danger-50 p-3 text-sm text-danger-800"
        >
          {t(`${KEY}.doubleBooked`, {
            names: clash
              .map(
                (item) =>
                  `${lookups.assessorName(item.assessorId)} (${item.scheduleCode ?? ''})`
              )
              .join(', '),
          })}
        </p>
      )}
      <FormTextarea
        label={`${t(`${KEY}.reason`)} *`}
        rows={3}
        fullWidth
        registration={register('reason')}
        error={msg(errors.reason)}
      />
      <FormCheckbox
        label={t(`${KEY}.notify`)}
        registration={register('notify')}
      />
      {notify && session && (
        <p className="text-sm text-gray-600">
          {t(`${KEY}.notifyCount`, {
            candidates: session.enrolledCount,
            assessors: session.assessorIds.length,
          })}
        </p>
      )}
    </form>
  )
}

interface RescheduleDialogProps {
  /** `null` closes the dialog */
  scheduleId: string | null
  /** Session preselected when the dialog opens */
  sessionId?: string
  isSubmitting: boolean
  onClose: () => void
  onConfirm: (args: Omit<RescheduleLspSessionArgs, 'scheduleId'>) => void
}

/** Reschedule one session of a schedule. The reason is mandatory. */
const RescheduleDialog: React.FC<RescheduleDialogProps> = ({
  scheduleId,
  sessionId,
  isSubmitting,
  onClose,
  onConfirm,
}) => {
  const { t } = useAppTranslation()
  const { data: schedule, isLoading } = useGetScheduleQuery(scheduleId ?? '', {
    skip: scheduleId === null,
  })

  const firstSessionId = sessionId ?? schedule?.sessions[0]?.id ?? ''

  return (
    <Modal
      isOpen={scheduleId !== null}
      onClose={isSubmitting ? () => undefined : onClose}
      title={t(`${KEY}.title`)}
      size="xl"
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
            isLoading={isSubmitting}
            isDisabled={!schedule}
          >
            {t(`${KEY}.confirm`)}
          </Button>
        </div>
      }
    >
      {isLoading || !schedule ? (
        <div className="flex justify-center py-8 text-primary-600">
          <Loader size="lg" />
        </div>
      ) : (
        <RescheduleForm
          key={schedule.id}
          schedule={schedule}
          initialSessionId={firstSessionId}
          onSubmit={onConfirm}
        />
      )}
    </Modal>
  )
}

export default RescheduleDialog
