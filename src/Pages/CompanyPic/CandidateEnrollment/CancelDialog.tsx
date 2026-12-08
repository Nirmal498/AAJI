import { useState } from 'react'

import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import Textarea from '@project/Components/Common/Textarea'
import { useAppTranslation } from '@project/i18n'
import { useCancelEnrollmentMutation } from '@project/Store/Api/companyPic.api'
import type { EnrollmentListItem } from '@project/Types/Features/companyPic'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import { enrollmentErrorMessage } from './enrollmentErrors'

const KEY = 'companyPic.candidateEnrollment'

interface CancelDialogProps {
  enrollment: EnrollmentListItem
  onClose: () => void
}

/** Cancels an enrollment with a reason. The seat goes to the waitlist. */
const CancelDialog: React.FC<CancelDialogProps> = ({ enrollment, onClose }) => {
  const { t } = useAppTranslation()
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)
  const [cancel, { isLoading }] = useCancelEnrollmentMutation()
  const missing = reason.trim() === ''

  const save = async () => {
    setTouched(true)
    if (missing) return
    try {
      await cancel({ id: enrollment.id, reason }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.cancelled`, { name: enrollment.fullName })
      )
      onClose()
    } catch (error) {
      showErrorToast(enrollmentErrorMessage(t, error, `${KEY}.errors.cancel`))
    }
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={t(`${KEY}.cancel.title`)}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            {t(`${KEY}.cancel.keep`)}
          </Button>
          <Button
            variant="danger"
            isLoading={isLoading}
            onClick={() => {
              void save()
            }}
          >
            {t(`${KEY}.cancel.confirm`)}
          </Button>
        </div>
      }
    >
      <p className="mb-3 text-sm text-gray-700">
        {enrollment.sessionDate
          ? t(`${KEY}.cancel.intro`, {
              name: enrollment.fullName,
              code: enrollment.scheduleCode,
              date: formatDisplayDate(enrollment.sessionDate),
            })
          : t(`${KEY}.cancel.introWaitlist`, {
              name: enrollment.fullName,
              code: enrollment.scheduleCode,
            })}
      </p>
      <p className="mb-3 text-xs text-gray-500">{t(`${KEY}.cancel.note`)}</p>
      <Textarea
        label={t(`${KEY}.cancel.reason`)}
        placeholder={t(`${KEY}.cancel.reasonPlaceholder`)}
        rows={3}
        required
        value={reason}
        error={
          touched && missing ? t(`${KEY}.errors.reasonRequired`) : undefined
        }
        onChange={(event) => {
          setReason(event.target.value)
        }}
        onBlur={() => {
          setTouched(true)
        }}
      />
    </Modal>
  )
}

export default CancelDialog
