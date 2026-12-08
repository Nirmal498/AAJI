import { useState } from 'react'

import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import Loader from '@project/Components/Common/Loader'
import { useAppTranslation } from '@project/i18n'
import { companyPicCandidateEnrollmentDetailPath } from '@project/Routes/paths'
import {
  useGetAssessmentSchedulesQuery,
  useGetEnrollmentQuery,
  useTransferEnrollmentMutation,
} from '@project/Store/Api/companyPic.api'
import type { AssessmentSchedule } from '@project/Types/Features/companyPic'
import { FORM_TRACK_LABELS, labelOf } from '@project/Utils/adminLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import { enrollmentErrorMessage } from './enrollmentErrors'
import ScheduleCard from './ScheduleCard'

const KEY = 'companyPic.candidateEnrollment'

/**
 * Moves an enrollment to another open schedule of the same scheme and form
 * track. The new request waits for LSP approval again.
 */
const TransferPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [scheduleId, setScheduleId] = useState<string | null>(null)
  const {
    data: enrollment,
    isLoading,
    error,
  } = useGetEnrollmentQuery(id, {
    refetchOnMountOrArgChange: true,
  })
  const { data: schedules, isLoading: isLoadingSchedules } =
    useGetAssessmentSchedulesQuery(
      {
        ...(enrollment
          ? { scheme: enrollment.scheme, formTrack: enrollment.formTrack }
          : {}),
      },
      { skip: !enrollment, refetchOnMountOrArgChange: true }
    )
  const [transfer, { isLoading: isSaving }] = useTransferEnrollmentMutation()

  const detailPath = companyPicCandidateEnrollmentDetailPath(id)
  const backLink = (
    <Link
      to={detailPath}
      className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t(`${KEY}.transfer.back`)}
    </Link>
  )

  if (isLoading) {
    return (
      <div aria-busy="true">
        {backLink}
        <div className="h-64 animate-pulse rounded-lg bg-gray-200" />
      </div>
    )
  }

  if (!enrollment) {
    return (
      <div>
        {backLink}
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          {enrollmentErrorMessage(t, error, `${KEY}.errors.load`)}
        </div>
      </div>
    )
  }

  const options = (schedules ?? []).filter(
    (item) => item.id !== enrollment.scheduleId
  )
  const reasonOf = (item: AssessmentSchedule) =>
    !item.openForEnrollment
      ? t(`${KEY}.schedule.notOpen`, {
          status: t(`admin.status.${item.status}`),
        })
      : item.usableSeats === 0
        ? t(`${KEY}.schedule.noSeatsForTransfer`)
        : undefined

  const save = async () => {
    if (!scheduleId) return
    try {
      const created = await transfer({ id: enrollment.id, scheduleId }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.transferred`, { name: enrollment.fullName })
      )
      void navigate(companyPicCandidateEnrollmentDetailPath(created.id), {
        replace: true,
      })
    } catch (err) {
      showErrorToast(enrollmentErrorMessage(t, err, `${KEY}.errors.transfer`))
    }
  }

  return (
    <div>
      {backLink}
      <PageHeader
        title={t(`${KEY}.transfer.title`, { name: enrollment.fullName })}
        description={t(`${KEY}.transfer.intro`, {
          code: enrollment.scheduleCode,
          scheme: `${enrollment.scheme} · ${labelOf(t, FORM_TRACK_LABELS, enrollment.formTrack)}`,
        })}
      />

      {!enrollment.changeable ? (
        <div
          role="alert"
          className="rounded-lg border border-warning-200 bg-warning-50 p-4 text-sm text-warning-900"
        >
          {t(`${KEY}.errors.enrollmentLocked`)}
        </div>
      ) : (
        <>
          <SectionCard title={t(`${KEY}.transfer.choose`)}>
            {isLoadingSchedules ? (
              <div className="flex justify-center py-10 text-primary-600">
                <Loader size="lg" />
              </div>
            ) : options.length === 0 ? (
              <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-600">
                {t(`${KEY}.transfer.none`)}
              </p>
            ) : (
              <div
                role="radiogroup"
                aria-label={t(`${KEY}.transfer.choose`)}
                className="grid grid-cols-1 gap-3 lg:grid-cols-2"
              >
                {options.map((item) => (
                  <ScheduleCard
                    key={item.id}
                    schedule={item}
                    selected={item.id === scheduleId}
                    disabledReason={reasonOf(item)}
                    onSelect={() => {
                      setScheduleId(item.id)
                    }}
                  />
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-gray-500">
              {t(`${KEY}.transfer.note`)}
            </p>
          </SectionCard>

          <div className="mt-4 flex justify-end gap-2 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <Button
              variant="secondary"
              disabled={isSaving}
              onClick={() => {
                void navigate(detailPath)
              }}
            >
              {t('admin.common.cancel')}
            </Button>
            <Button
              disabled={!scheduleId}
              isLoading={isSaving}
              onClick={() => {
                void save()
              }}
            >
              {t(`${KEY}.transfer.confirm`)}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

export default TransferPage
