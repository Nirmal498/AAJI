import { useState } from 'react'

import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import Loader from '@project/Components/Common/Loader'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import {
  useGetAssessmentSchedulesQuery,
  useTransferEnrollmentMutation,
} from '@project/Store/Api/companyPic.api'
import type { EnrollmentListItem } from '@project/Types/Features/companyPic'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import { enrollmentErrorMessage } from './enrollmentErrors'
import ScheduleCard from './ScheduleCard'

const KEY = 'companyPic.candidateEnrollment'

interface TransferDialogProps {
  enrollment: EnrollmentListItem
  onClose: () => void
}

/** Moves an enrollment to another open schedule of the same scheme. */
const TransferDialog: React.FC<TransferDialogProps> = ({
  enrollment,
  onClose,
}) => {
  const { t } = useAppTranslation()
  const [scheduleId, setScheduleId] = useState<string | null>(null)
  const { data: schedules, isLoading } = useGetAssessmentSchedulesQuery({
    scheme: enrollment.scheme,
  })
  const [transfer, { isLoading: isSaving }] = useTransferEnrollmentMutation()
  const options = (schedules ?? []).filter(
    (item) => item.id !== enrollment.scheduleId
  )

  const reasonOf = (status: string, usableSeats: number) =>
    status === 'CLOSED'
      ? t(`${KEY}.schedule.closed`)
      : usableSeats === 0
        ? t(`${KEY}.schedule.noSeatsForTransfer`)
        : undefined

  const save = async () => {
    if (!scheduleId) return
    try {
      await transfer({ id: enrollment.id, scheduleId }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.transferred`, { name: enrollment.fullName })
      )
      onClose()
    } catch (error) {
      showErrorToast(enrollmentErrorMessage(t, error, `${KEY}.errors.transfer`))
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="4xl"
      title={t(`${KEY}.transfer.title`, { name: enrollment.fullName })}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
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
      }
    >
      <p className="mb-4 text-sm text-gray-600">
        {t(`${KEY}.transfer.intro`, {
          code: enrollment.scheduleCode,
          scheme: enrollment.scheme,
        })}
      </p>
      {isLoading ? (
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
          aria-label={t(`${KEY}.transfer.title`, { name: enrollment.fullName })}
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          {options.map((item) => (
            <ScheduleCard
              key={item.id}
              schedule={item}
              selected={item.id === scheduleId}
              disabledReason={reasonOf(item.status, item.usableSeats)}
              onSelect={() => {
                setScheduleId(item.id)
              }}
            />
          ))}
        </div>
      )}
      <p className="mt-3 text-xs text-gray-500">{t(`${KEY}.transfer.note`)}</p>
    </Modal>
  )
}

export default TransferDialog
