import { useMemo, useState } from 'react'

import { Check, Info, Search } from 'lucide-react'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import Loader from '@project/Components/Common/Loader'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import {
  useEnrollCandidatesMutation,
  useGetAssessmentSchedulesQuery,
  useGetEligibleCandidatesQuery,
  usePreviewEnrollmentQuery,
} from '@project/Store/Api/companyPic.api'
import type { Scheme } from '@project/Types/Features/admin'
import type {
  AssessmentMode,
  EnrollmentSummary,
} from '@project/Types/Features/companyPic'
import { FORM_TRACK_LABELS, labelOf } from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import { enrollmentErrorMessage } from './enrollmentErrors'
import ScheduleCard from './ScheduleCard'

const KEY = 'companyPic.candidateEnrollment'
const SCHEMES: Scheme[] = ['JK3', 'JK4']
type Step = 1 | 2 | 3

interface EnrolWizardProps {
  summary: EnrollmentSummary | undefined
  initialScheme?: Scheme | undefined
  onClose: () => void
}

const Stepper: React.FC<{ step: Step }> = ({ step }) => {
  const { t } = useAppTranslation()
  const steps: { value: Step; label: string }[] = [
    { value: 1, label: t(`${KEY}.wizard.steps.schedule`) },
    { value: 2, label: t(`${KEY}.wizard.steps.agents`) },
    { value: 3, label: t(`${KEY}.wizard.steps.review`) },
  ]
  return (
    <ol className="mb-5 flex flex-wrap items-center gap-2 text-sm">
      {steps.map((item, index) => {
        const done = item.value < step
        const current = item.value === step
        return (
          <li key={item.value} className="flex items-center gap-2">
            <span
              aria-current={current ? 'step' : undefined}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                done
                  ? 'bg-success-600 text-white'
                  : current
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-600'
              }`}
            >
              {done ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                item.value
              )}
            </span>
            <span
              className={
                current ? 'font-semibold text-gray-900' : 'text-gray-600'
              }
            >
              {item.label}
            </span>
            {index < steps.length - 1 && (
              <span className="mx-1 h-px w-6 bg-gray-300" aria-hidden="true" />
            )}
          </li>
        )
      })}
    </ol>
  )
}

/**
 * Enrol eligible agents (SOW Module 8). Schedule first, because its scheme
 * decides which agents can join; then the agents; then a preview of the
 * session and assessor the system assigns to each one, before saving.
 */
const EnrolWizard: React.FC<EnrolWizardProps> = ({
  summary,
  initialScheme,
  onClose,
}) => {
  const { t } = useAppTranslation()
  const firstScheme: Scheme =
    initialScheme ??
    (summary?.readyByScheme.JK3 === 0 && summary.readyByScheme.JK4 > 0
      ? 'JK4'
      : 'JK3')
  const [step, setStep] = useState<Step>(1)
  const [scheme, setScheme] = useState<Scheme>(firstScheme)
  const [mode, setMode] = useState<AssessmentMode | ''>('')
  const [scheduleId, setScheduleId] = useState<string | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [search, setSearch] = useState('')

  const { data: schedules, isFetching: isLoadingSchedules } =
    useGetAssessmentSchedulesQuery({ scheme, ...(mode ? { mode } : {}) })
  const { data: candidates } = useGetEligibleCandidatesQuery()
  const {
    data: preview,
    isFetching: isPreviewing,
    error: previewError,
  } = usePreviewEnrollmentQuery(
    { scheduleId: scheduleId ?? '', agentIds: selected },
    { skip: step !== 3 || !scheduleId || selected.length === 0 }
  )
  const [enrol, { isLoading: isEnrolling }] = useEnrollCandidatesMutation()

  const schedule = schedules?.find((item) => item.id === scheduleId)
  const pool = useMemo(
    () => (candidates ?? []).filter((item) => item.scheme === scheme),
    [candidates, scheme]
  )
  const term = search.trim().toLowerCase()
  const visible = pool.filter(
    (item) =>
      term === '' ||
      item.fullName.toLowerCase().includes(term) ||
      item.agentCode.toLowerCase().includes(term)
  )
  const allVisibleSelected =
    visible.length > 0 && visible.every((item) => selected.includes(item.id))
  const overflow = schedule
    ? Math.max(selected.length - schedule.usableSeats, 0)
    : 0

  const chooseScheme = (value: Scheme) => {
    setScheme(value)
    setScheduleId(null)
    setSelected([])
  }

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    const ids = visible.map((item) => item.id)
    setSelected((prev) =>
      allVisibleSelected
        ? prev.filter((id) => !ids.includes(id))
        : [...new Set([...prev, ...ids])]
    )
  }

  const confirm = async () => {
    if (!scheduleId) return
    try {
      const result = await enrol({ scheduleId, agentIds: selected }).unwrap()
      showSuccessToast(
        result.waitlisted > 0
          ? t(`${KEY}.toast.enrolledWithWaitlist`, {
              enrolled: result.enrolled,
              waitlisted: result.waitlisted,
            })
          : t(`${KEY}.toast.enrolled`, { count: result.enrolled })
      )
      onClose()
    } catch (error) {
      showErrorToast(enrollmentErrorMessage(t, error, `${KEY}.errors.enrol`))
    }
  }

  // ── Step 1 · schedule ──────────────────────────────────────────────────────
  const stepSchedule = (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t(`${KEY}.wizard.scheme`)}
          className="flex gap-1 rounded-lg bg-gray-100 p-1"
        >
          {SCHEMES.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={scheme === value}
              onClick={() => {
                chooseScheme(value)
              }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-primary-300 focus:outline-none ${
                scheme === value
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {value}
              <span className="ml-1.5 rounded-full bg-gray-200 px-1.5 text-xs text-gray-700">
                {t(`${KEY}.wizard.waiting`, {
                  count: summary?.readyByScheme[value] ?? 0,
                })}
              </span>
            </button>
          ))}
        </div>
        <div
          role="group"
          aria-label={t(`${KEY}.wizard.mode`)}
          className="flex gap-1 rounded-lg bg-gray-100 p-1"
        >
          {(['', 'ONLINE', 'OFFLINE'] as const).map((value) => (
            <button
              key={value || 'ALL'}
              type="button"
              aria-pressed={mode === value}
              onClick={() => {
                setMode(value)
                setScheduleId(null)
              }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-primary-300 focus:outline-none ${
                mode === value
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {value ? t(`${KEY}.mode.${value}`) : t('admin.common.all')}
            </button>
          ))}
        </div>
      </div>

      {isLoadingSchedules && !schedules ? (
        <div className="flex justify-center py-10 text-primary-600">
          <Loader size="lg" />
        </div>
      ) : (schedules ?? []).length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-600">
          {t(`${KEY}.wizard.noSchedules`, { scheme })}
        </p>
      ) : (
        <div
          role="radiogroup"
          aria-label={t(`${KEY}.wizard.steps.schedule`)}
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          {(schedules ?? []).map((item) => (
            <ScheduleCard
              key={item.id}
              schedule={item}
              selected={item.id === scheduleId}
              disabledReason={
                item.status === 'CLOSED'
                  ? t(`${KEY}.schedule.closed`)
                  : undefined
              }
              onSelect={() => {
                setScheduleId(item.id)
              }}
            />
          ))}
        </div>
      )}
    </div>
  )

  // ── Step 2 · agents ────────────────────────────────────────────────────────
  const stepAgents = (
    <div>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Input
            label={t(`${KEY}.search`)}
            type="search"
            fullWidth
            placeholder={t(`${KEY}.wizard.searchAgents`)}
            value={search}
            className="pl-9"
            onChange={(event) => {
              setSearch(event.target.value)
            }}
          />
          <Search
            className="pointer-events-none absolute bottom-2.5 left-3 h-4 w-4 text-gray-400"
            aria-hidden="true"
          />
        </div>
        <p className="text-sm text-gray-600" aria-live="polite">
          {t(`${KEY}.wizard.selectedOfSeats`, {
            selected: selected.length,
            seats: schedule?.usableSeats ?? 0,
          })}
        </p>
      </div>

      {overflow > 0 && (
        <div className="mb-3 flex items-start gap-2 rounded-lg border border-warning-200 bg-warning-50 p-3 text-sm text-warning-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {t(`${KEY}.wizard.overflow`, { count: overflow })}
        </div>
      )}

      {pool.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-600">
          {t(`${KEY}.wizard.noAgents`, { scheme })}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold tracking-wide text-gray-600 uppercase">
                <th className="w-10 px-3 py-2">
                  <input
                    type="checkbox"
                    aria-label={t(`${KEY}.wizard.selectAll`)}
                    checked={allVisibleSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-gray-300 text-primary-600"
                  />
                </th>
                <th className="px-3 py-2">{t(`${KEY}.table.agent`)}</th>
                <th className="px-3 py-2">{t(`${KEY}.table.formTrack`)}</th>
                <th className="px-3 py-2">{t(`${KEY}.table.officeCity`)}</th>
                <th className="px-3 py-2">{t(`${KEY}.table.eligibleSince`)}</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => {
                const checked = selected.includes(item.id)
                return (
                  <tr
                    key={item.id}
                    onClick={() => {
                      toggle(item.id)
                    }}
                    className={`cursor-pointer border-b border-gray-100 ${checked ? 'bg-primary-50' : 'hover:bg-gray-50'}`}
                  >
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        aria-label={t(`${KEY}.wizard.selectAgent`, {
                          name: item.fullName,
                        })}
                        checked={checked}
                        onChange={() => {
                          toggle(item.id)
                        }}
                        onClick={(event) => {
                          event.stopPropagation()
                        }}
                        className="h-4 w-4 rounded border-gray-300 text-primary-600"
                      />
                    </td>
                    <td className="px-3 py-2">
                      <p className="font-medium text-gray-900">
                        {item.fullName}
                      </p>
                      <p className="text-xs text-gray-500">{item.agentCode}</p>
                    </td>
                    <td className="px-3 py-2 text-gray-700">
                      {labelOf(t, FORM_TRACK_LABELS, item.formTrack)}
                    </td>
                    <td className="px-3 py-2 text-gray-700">
                      {item.officeCity}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                      {item.eligibleSince
                        ? formatDisplayDate(item.eligibleSince)
                        : '–'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

  // ── Step 3 · review ────────────────────────────────────────────────────────
  const stepReview = (
    <div>
      {schedule && (
        <p className="mb-3 text-sm text-gray-700">
          {t(`${KEY}.wizard.reviewIntro`, {
            count: selected.length,
            code: schedule.code,
          })}
        </p>
      )}
      <div className="mb-3 flex items-start gap-2 rounded-lg border border-primary-100 bg-primary-50 p-3 text-sm text-primary-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        {t(`${KEY}.wizard.assignmentRule`)}
      </div>
      {isPreviewing ? (
        <div className="flex justify-center py-10 text-primary-600">
          <Loader size="lg" />
        </div>
      ) : previewError ? (
        <p role="alert" className="text-sm text-danger-700">
          {enrollmentErrorMessage(t, previewError, `${KEY}.errors.preview`)}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold tracking-wide text-gray-600 uppercase">
                <th className="px-3 py-2">{t(`${KEY}.table.agent`)}</th>
                <th className="px-3 py-2">{t(`${KEY}.table.session`)}</th>
                <th className="px-3 py-2">{t(`${KEY}.table.assessor`)}</th>
              </tr>
            </thead>
            <tbody>
              {(preview?.placements ?? []).map((item) => (
                <tr key={item.agentId} className="border-b border-gray-100">
                  <td className="px-3 py-2">
                    <p className="font-medium text-gray-900">{item.fullName}</p>
                    <p className="text-xs text-gray-500">{item.agentCode}</p>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                    {item.sessionDate ? (
                      `${formatDisplayDate(item.sessionDate)} · ${item.startTime ?? ''}–${item.endTime ?? ''}`
                    ) : (
                      <span className="rounded-full bg-secondary-100 px-2 py-0.5 text-xs font-semibold text-secondary-800">
                        {t(`${KEY}.waitlistPosition`, {
                          position: item.waitlistPosition,
                        })}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-gray-700">
                    {item.assessorName ?? '–'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {preview && (
        <p className="mt-3 text-sm text-gray-600">
          {t(`${KEY}.wizard.reviewTotals`, {
            enrolled: preview.enrolled,
            waitlisted: preview.waitlisted,
          })}
        </p>
      )}
      <p className="mt-2 text-xs text-gray-500">
        {t(`${KEY}.wizard.nextStep`)}
      </p>
    </div>
  )

  const canContinue =
    (step === 1 && schedule?.status === 'OPEN') ||
    (step === 2 && selected.length > 0)

  const footer = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button variant="secondary" onClick={onClose} disabled={isEnrolling}>
        {t('admin.common.cancel')}
      </Button>
      <div className="flex gap-2">
        {step > 1 && (
          <Button
            variant="ghost"
            disabled={isEnrolling}
            onClick={() => {
              setStep((prev) => (prev === 3 ? 2 : 1))
            }}
          >
            {t(`${KEY}.wizard.back`)}
          </Button>
        )}
        {step < 3 ? (
          <Button
            disabled={!canContinue}
            onClick={() => {
              setStep((prev) => (prev === 1 ? 2 : 3))
            }}
          >
            {t(`${KEY}.wizard.next`)}
          </Button>
        ) : (
          <Button
            isLoading={isEnrolling}
            disabled={isPreviewing || !preview}
            onClick={() => {
              void confirm()
            }}
          >
            {t(`${KEY}.wizard.confirm`, { count: selected.length })}
          </Button>
        )}
      </div>
    </div>
  )

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="4xl"
      title={t(`${KEY}.wizard.title`)}
      footer={footer}
    >
      <Stepper step={step} />
      {step === 1 ? stepSchedule : step === 2 ? stepAgents : stepReview}
    </Modal>
  )
}

export default EnrolWizard
