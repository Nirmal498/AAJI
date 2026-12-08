import { useMemo } from 'react'

import {
  type Control,
  Controller,
  type FieldError,
  type FieldErrors,
  useFieldArray,
  useForm,
  useWatch,
} from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import Loader from '@project/Components/Common/Loader'
import {
  FormInput,
  FormRadio,
  FormRichText,
  FormSelect,
} from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, lspScheduleDetailPath } from '@project/Routes/paths'
import {
  createScheduleSchema,
  type ScheduleFormValues,
  type ScheduleSessionFormValues,
} from '@project/Schemas/lspSchedule.schema'
import {
  useGetAssessorBookingsQuery,
  useGetScheduleQuery,
  useSaveScheduleMutation,
} from '@project/Store/Api/lsp.api'
import {
  LSP_ASSESSMENT_TYPES,
  type LspAssessorBooking,
  type LspSchedule,
  type LspScheduleValues,
} from '@project/Types/Features/lsp'
import { FORM_TRACK_LABELS, toOptions } from '@project/Utils/adminLookups'
import {
  LSP_ASSESSMENT_TYPE_LABELS,
  LSP_SESSION_MODE_LABELS,
  lspOptions,
} from '@project/Utils/lspLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import AssessorPicker from './AssessorPicker'
import CenterSelect from './CenterSelect'
import { translateError } from './formErrors'
import {
  canEdit,
  findConflictOfInterest,
  findDoubleBookings,
  todayIso,
} from './scheduleRules'
import { useScheduleLookups } from './useScheduleLookups'
import ZoomMeetingInfo from './ZoomMeetingInfo'

const KEY = 'lsp.schedules'
const MAX_NAME_LENGTH = 150

const emptySession = (): ScheduleSessionFormValues => ({
  name: '',
  date: '',
  startTime: '',
  endTime: '',
  mode: 'OFFLINE',
  centerId: '',
  // Blank until the user types, so the required message shows
  capacity: '' as unknown as number,
  assessorIds: [],
  enrolledCount: 0,
  originalDate: '',
})

const toFormValues = (schedule?: LspSchedule): ScheduleFormValues => ({
  name: schedule?.name ?? '',
  schemeId: schedule?.schemeId ?? '',
  formTrack: schedule?.formTrack ?? ('' as ScheduleFormValues['formTrack']),
  assessmentTypes: schedule?.assessmentTypes ?? [],
  instructions: schedule?.instructions ?? '',
  sessions: schedule
    ? schedule.sessions.map((session) => ({
        id: session.id,
        name: session.name,
        date: session.date,
        startTime: session.startTime,
        endTime: session.endTime,
        mode: session.mode,
        centerId: session.centerId ?? '',
        capacity: session.capacity,
        assessorIds: session.assessorIds,
        enrolledCount: session.enrolledCount,
        originalDate: session.date,
      }))
    : [emptySession()],
})

const toApiValues = (values: ScheduleFormValues): LspScheduleValues => ({
  name: values.name.trim(),
  schemeId: values.schemeId,
  formTrack: values.formTrack,
  assessmentTypes: values.assessmentTypes,
  instructions: values.instructions,
  sessions: values.sessions.map((session) => ({
    ...(session.id ? { id: session.id } : {}),
    name: session.name.trim(),
    date: session.date,
    startTime: session.startTime,
    endTime: session.endTime,
    mode: session.mode,
    centerId: session.mode === 'OFFLINE' ? session.centerId : null,
    capacity: session.capacity,
    assessorIds: session.assessorIds,
  })),
})

interface ScheduleFormProps {
  /** Present when editing, absent when creating */
  schedule?: LspSchedule
}

interface SessionFieldsProps {
  index: number
  control: Control<ScheduleFormValues>
  errors: FieldErrors<ScheduleFormValues>
  schedule: LspSchedule | undefined
  lookups: ReturnType<typeof useScheduleLookups>
  bookings: LspAssessorBooking[]
  register: ReturnType<typeof useForm<ScheduleFormValues>>['register']
  canRemove: boolean
  onRemove: () => void
}

const SessionFields: React.FC<SessionFieldsProps> = ({
  index,
  control,
  errors,
  schedule,
  lookups,
  bookings,
  register,
  canRemove,
  onRemove,
}) => {
  const { t } = useAppTranslation()
  const session = useWatch({
    control,
    name: `sessions.${String(index)}` as `sessions.${number}`,
  })
  const sessionErrors = errors.sessions?.[index]
  const locked = session.enrolledCount > 0

  const msg = (error: FieldError | undefined) =>
    translateError(t, error, { max: MAX_NAME_LENGTH })
  const name = <K extends keyof ScheduleSessionFormValues>(
    field: K
  ): `sessions.${number}.${K}` =>
    `sessions.${String(index)}.${field}` as `sessions.${number}.${K}`

  const storedSession = schedule?.sessions.find(
    (item) => item.id === session.id
  )
  const enrolledCompanyIds = storedSession?.enrolledCompanyIds ?? []

  // Assessors booked at an overlapping time in other schedules
  const bookedBy = new Map<string, string | null>()
  if (session.date && session.startTime && session.endTime) {
    for (const assessor of lookups.assessors) {
      const [clash] = findDoubleBookings(
        session,
        [assessor.id],
        bookings,
        (booking) => booking.scheduleId === schedule?.id
      )
      if (clash) bookedBy.set(assessor.id, clash.scheduleCode)
    }
  }
  const conflictIds = findConflictOfInterest(
    session.assessorIds,
    lookups.assessorCompanyId,
    enrolledCompanyIds
  )

  return (
    <div className="rounded-lg border border-gray-200 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-gray-900">
          {t(`${KEY}.form.sessionTitle`, { number: index + 1 })}
          {locked && (
            <span className="ml-2 text-xs font-normal text-gray-500">
              {t(`${KEY}.form.enrolledNote`, { count: session.enrolledCount })}
            </span>
          )}
        </h3>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!canRemove || locked}
          title={locked ? t(`${KEY}.form.removeLocked`) : undefined}
          onClick={onRemove}
        >
          <Trash2 className="mr-1 h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.form.removeSession`)}
        </Button>
      </div>

      <FormInput
        label={`${t(`${KEY}.fields.sessionName`)} *`}
        registration={register(name('name'))}
        error={msg(sessionErrors?.name)}
        fullWidth
      />

      {/* Date, time and venue of a session with candidates change through Reschedule */}
      <fieldset disabled={locked} className="m-0 min-w-0 border-0 p-0">
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-3">
          <FormInput
            label={`${t(`${KEY}.fields.date`)} *`}
            type="date"
            registration={register(name('date'))}
            error={msg(sessionErrors?.date)}
            fullWidth
          />
          <FormInput
            label={`${t(`${KEY}.fields.startTime`)} *`}
            type="time"
            registration={register(name('startTime'))}
            error={msg(sessionErrors?.startTime)}
            fullWidth
          />
          <FormInput
            label={`${t(`${KEY}.fields.endTime`)} *`}
            type="time"
            registration={register(name('endTime'))}
            error={msg(sessionErrors?.endTime)}
            fullWidth
          />
        </div>
        <FormRadio
          label={`${t(`${KEY}.fields.mode`)} *`}
          id={`session-${String(index)}-mode`}
          registration={register(name('mode'))}
          options={lspOptions(t, LSP_SESSION_MODE_LABELS)}
        />
        {session.mode === 'OFFLINE' ? (
          <Controller
            control={control}
            name={name('centerId')}
            render={({ field }) => (
              <CenterSelect
                id={`session-${String(index)}-center`}
                label={`${t(`${KEY}.fields.center`)} *`}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                buttonRef={field.ref}
                errorKey={sessionErrors?.centerId?.message}
                disabled={locked}
              />
            )}
          />
        ) : (
          <ZoomMeetingInfo
            meeting={
              storedSession?.mode === 'ONLINE' ? storedSession.meeting : null
            }
            pending={
              !schedule || schedule.status === 'DRAFT' ? 'onPublish' : 'onSave'
            }
          />
        )}
      </fieldset>

      <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
        <FormInput
          label={`${t(`${KEY}.fields.capacity`)} *`}
          type="number"
          registration={register(name('capacity'), { valueAsNumber: true })}
          error={msg(sessionErrors?.capacity)}
          fullWidth
        />
      </div>

      <Controller
        control={control}
        name={name('assessorIds')}
        render={({ field }) => (
          <AssessorPicker
            idPrefix={`session-${String(index)}-assessor`}
            label={`${t(`${KEY}.fields.assessors`)} *`}
            assessors={lookups.assessors}
            selectedIds={field.value}
            onChange={field.onChange}
            bookedBy={bookedBy}
            conflictIds={conflictIds}
            error={
              sessionErrors?.assessorIds?.message
                ? t(sessionErrors.assessorIds.message)
                : undefined
            }
          />
        )}
      />
    </div>
  )
}

const ScheduleForm: React.FC<ScheduleFormProps> = ({ schedule }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const lookups = useScheduleLookups()
  const { data: bookings = [] } = useGetAssessorBookingsQuery()
  const [saveSchedule, { isLoading: isSaving }] = useSaveScheduleMutation()

  const schema = useMemo(
    () =>
      createScheduleSchema({
        today: todayIso(),
        bookings,
        scheduleId: schedule?.id,
      }),
    [bookings, schedule?.id]
  )

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(schedule),
    mode: 'onTouched',
  })
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'sessions',
  })

  const isDraftFlow = !schedule || schedule.status === 'DRAFT'
  const cancelPath = schedule
    ? lspScheduleDetailPath(schedule.id)
    : AppPaths.LSP_SCHEDULES

  const msg = (error: FieldError | undefined) =>
    translateError(t, error, { max: MAX_NAME_LENGTH })

  const submit = (publish: boolean) => (values: ScheduleFormValues) => {
    void (async () => {
      try {
        const saved = await saveSchedule({
          ...(schedule ? { id: schedule.id } : {}),
          values: toApiValues(values),
          publish,
        }).unwrap()
        showSuccessToast(
          t(`${KEY}.toast.${publish ? 'published' : 'saved'}`, {
            code: saved.scheduleCode,
          })
        )
        void navigate(lspScheduleDetailPath(saved.id), { replace: true })
      } catch (error) {
        showErrorToast(getErrorMessage(t, error, `${KEY}.errors.save`))
      }
    })()
  }

  const sessionsRootError =
    errors.sessions?.root?.message ?? errors.sessions?.message

  return (
    <form
      noValidate
      onSubmit={(event) => {
        // Enter in a text field saves as draft for new schedules, publishes nothing
        void handleSubmit(submit(!isDraftFlow))(event)
      }}
    >
      <SectionCard title={t(`${KEY}.form.header`)} className="mb-4">
        <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <FormInput
              label={`${t(`${KEY}.fields.name`)} *`}
              registration={register('name')}
              error={msg(errors.name)}
              fullWidth
            />
          </div>
          <FormSelect
            label={`${t(`${KEY}.fields.scheme`)} *`}
            registration={register('schemeId')}
            error={msg(errors.schemeId)}
            options={lookups.schemes.map((scheme) => ({
              value: scheme.id,
              label: `${scheme.competencyLevelName} (${scheme.name})`,
            }))}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            fullWidth
          />
          <FormSelect
            label={`${t(`${KEY}.fields.formTrack`)} *`}
            registration={register('formTrack')}
            error={msg(errors.formTrack)}
            options={toOptions(t, FORM_TRACK_LABELS)}
            placeholder={t(`${KEY}.selectPlaceholder`)}
            fullWidth
          />
        </div>

        <Controller
          control={control}
          name="assessmentTypes"
          render={({ field }) => (
            <fieldset className="mb-4">
              <legend className="mb-2 text-sm font-medium text-gray-700">
                {`${t(`${KEY}.fields.assessmentTypes`)} *`}
              </legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {LSP_ASSESSMENT_TYPES.map((type) => (
                  <label
                    key={type}
                    className="flex cursor-pointer items-center gap-2 text-sm text-gray-700"
                  >
                    <input
                      type="checkbox"
                      checked={field.value.includes(type)}
                      onChange={() => {
                        field.onChange(
                          field.value.includes(type)
                            ? field.value.filter((value) => value !== type)
                            : [...field.value, type]
                        )
                      }}
                      className="rounded border-gray-300 text-primary-600 focus:ring-1 focus:ring-primary-500"
                    />
                    {t(LSP_ASSESSMENT_TYPE_LABELS[type])}
                  </label>
                ))}
              </div>
              {errors.assessmentTypes?.message && (
                <p className="mt-1 text-sm text-danger-600" role="alert">
                  {t(errors.assessmentTypes.message)}
                </p>
              )}
            </fieldset>
          )}
        />

        <Controller
          control={control}
          name="instructions"
          render={({ field }) => (
            <FormRichText
              label={t(`${KEY}.fields.instructions`)}
              helperText={t(`${KEY}.fields.instructionsHelp`)}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
      </SectionCard>

      <SectionCard title={t(`${KEY}.form.sessions`)} className="mb-4">
        <div className="space-y-4">
          {fields.map((field, index) => (
            <SessionFields
              key={field.id}
              index={index}
              control={control}
              errors={errors}
              schedule={schedule}
              lookups={lookups}
              bookings={bookings}
              register={register}
              canRemove={fields.length > 1}
              onRemove={() => {
                remove(index)
              }}
            />
          ))}
        </div>
        {sessionsRootError && (
          <p className="mt-2 text-sm text-danger-600" role="alert">
            {t(sessionsRootError)}
          </p>
        )}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-3"
          onClick={() => {
            append(emptySession())
          }}
        >
          <Plus className="mr-1 h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.form.addSession`)}
        </Button>
      </SectionCard>

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          disabled={isSaving}
          onClick={() => {
            void navigate(cancelPath)
          }}
        >
          {t('admin.common.cancel')}
        </Button>
        {isDraftFlow ? (
          <>
            <Button
              type="button"
              variant="secondary"
              isLoading={isSaving}
              onClick={(event) => {
                void handleSubmit(submit(false))(event)
              }}
            >
              {t(`${KEY}.form.saveDraft`)}
            </Button>
            <Button
              type="button"
              isLoading={isSaving}
              onClick={(event) => {
                void handleSubmit(submit(true))(event)
              }}
            >
              {t(`${KEY}.form.publish`)}
            </Button>
          </>
        ) : (
          <Button type="submit" isLoading={isSaving}>
            {t('admin.common.save')}
          </Button>
        )}
      </div>
    </form>
  )
}

/** Create (`/new`, no id) and edit (`/:id/edit`) screen of one schedule. */
const ScheduleFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const isEdit = id !== undefined
  const {
    data: schedule,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetScheduleQuery(id ?? '', { skip: !isEdit })

  let body: React.ReactNode
  if (isEdit && isLoading) {
    body = (
      <div className="flex justify-center py-16 text-primary-600">
        <Loader size="lg" />
      </div>
    )
  } else if (isEdit && (isError || !schedule)) {
    body = (
      <div
        role="alert"
        className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
      >
        <p>{getErrorMessage(t, error, `${KEY}.errors.loadDetail`)}</p>
        <Button
          className="mt-3"
          size="sm"
          variant="danger"
          onClick={() => {
            void refetch()
          }}
        >
          {t('admin.common.retry')}
        </Button>
      </div>
    )
  } else if (schedule && !canEdit(schedule.status)) {
    body = (
      <div
        role="alert"
        className="rounded-lg border border-warning-200 bg-warning-50 p-4 text-sm text-warning-800"
      >
        {t(`${KEY}.form.frozen`)}
      </div>
    )
  } else {
    // key remounts the form when the record changes, so defaults reload
    body = (
      <ScheduleForm
        key={schedule?.id ?? 'new'}
        {...(schedule ? { schedule } : {})}
      />
    )
  }

  return (
    <div>
      <Link
        to={AppPaths.LSP_SCHEDULES}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t(`${KEY}.back`)}
      </Link>

      <PageHeader
        title={
          isEdit
            ? (schedule?.name ?? t(`${KEY}.form.editTitle`))
            : t(`${KEY}.form.createTitle`)
        }
        description={t(
          `${KEY}.form.${isEdit ? 'editDescription' : 'createDescription'}`
        )}
      />

      {body}
    </div>
  )
}

export default ScheduleFormPage
