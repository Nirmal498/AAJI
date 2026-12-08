import type React from 'react'

import { FieldList } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import Loader from '@project/Components/Common/Loader'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import { useGetEnrollmentQuery } from '@project/Store/Api/companyPic.api'
import type { EnrollmentListItem } from '@project/Types/Features/companyPic'
import {
  CLASSIFICATION_LABELS,
  FORM_TRACK_LABELS,
  labelOf,
} from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'

import { enrollmentErrorMessage } from './enrollmentErrors'

const KEY = 'companyPic.candidateEnrollment'

interface EnrollmentDetailDialogProps {
  id: string
  onClose: () => void
  onTransfer: (enrollment: EnrollmentListItem) => void
  onCancel: (enrollment: EnrollmentListItem) => void
}

/** Enrollment details and history, with transfer and cancel when allowed. */
const EnrollmentDetailDialog: React.FC<EnrollmentDetailDialogProps> = ({
  id,
  onClose,
  onTransfer,
  onCancel,
}) => {
  const { t } = useAppTranslation()
  const { data: detail, isLoading, error } = useGetEnrollmentQuery(id)

  let body: React.ReactNode
  if (isLoading) {
    body = (
      <div className="flex justify-center py-10 text-primary-600">
        <Loader size="lg" />
      </div>
    )
  } else if (!detail) {
    body = (
      <p role="alert" className="text-sm text-danger-700">
        {enrollmentErrorMessage(t, error, `${KEY}.errors.load`)}
      </p>
    )
  } else {
    body = (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={detail.status} />
          {detail.waitlistPosition !== null && (
            <span className="text-sm text-gray-600">
              {t(`${KEY}.waitlistPosition`, {
                position: detail.waitlistPosition,
              })}
            </span>
          )}
        </div>
        <p className="text-sm text-gray-600">
          {t(`${KEY}.statusHelp.${detail.status}`)}
        </p>
        {detail.cancellationReason && (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-800">
            <p className="font-medium">
              {t(`${KEY}.detail.cancellationReason`)}
            </p>
            <p className="mt-1">{detail.cancellationReason}</p>
          </div>
        )}
        <FieldList
          items={[
            {
              label: t(`${KEY}.table.agent`),
              value: `${detail.fullName} (${detail.agentCode})`,
            },
            { label: t(`${KEY}.detail.nik`), value: detail.nik },
            {
              label: t(`${KEY}.detail.classification`),
              value: labelOf(t, CLASSIFICATION_LABELS, detail.classification),
            },
            {
              label: t(`${KEY}.table.formTrack`),
              value: `${detail.scheme} · ${labelOf(t, FORM_TRACK_LABELS, detail.formTrack)}`,
            },
            {
              label: t(`${KEY}.table.schedule`),
              value: `${detail.scheduleCode} · ${t(`${KEY}.mode.${detail.mode}`)}`,
            },
            {
              label: t(`${KEY}.table.session`),
              value: detail.sessionDate
                ? `${formatDisplayDate(detail.sessionDate)} · ${detail.startTime ?? ''}–${detail.endTime ?? ''}`
                : null,
            },
            {
              label: t(`${KEY}.detail.venue`),
              value:
                detail.mode === 'ONLINE'
                  ? t(`${KEY}.mode.ONLINE`)
                  : [detail.venueName, detail.venueAddress]
                      .filter(Boolean)
                      .join(', '),
              wide: true,
            },
            { label: t(`${KEY}.table.assessor`), value: detail.assessorName },
            { label: t(`${KEY}.detail.email`), value: detail.email },
            { label: t(`${KEY}.detail.phone`), value: detail.phoneNumber },
            {
              label: t(`${KEY}.table.enrolledAt`),
              value: formatDisplayDateTime(detail.enrolledAt),
            },
          ]}
        />
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wide text-gray-600 uppercase">
            {t(`${KEY}.detail.history`)}
          </p>
          <ol className="space-y-2">
            {detail.history.map((item) => (
              <li
                key={item.id}
                className="rounded-md border border-gray-100 bg-gray-50 px-3 py-2 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-gray-900">
                    {t(`${KEY}.historyAction.${item.action}`)}
                  </span>
                  <time className="text-xs text-gray-500">
                    {formatDisplayDateTime(item.date)}
                  </time>
                </div>
                <p className="text-xs text-gray-600">{item.performedBy}</p>
                {item.comment && (
                  <p className="mt-1 text-sm text-gray-700">{item.comment}</p>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    )
  }

  return (
    <Modal
      isOpen
      onClose={onClose}
      size="lg"
      title={t(`${KEY}.detail.title`)}
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            {t('common.close')}
          </Button>
          {detail?.changeable && (
            <>
              <Button
                variant="danger"
                onClick={() => {
                  onCancel(detail)
                }}
              >
                {t(`${KEY}.actions.cancel`)}
              </Button>
              <Button
                onClick={() => {
                  onTransfer(detail)
                }}
              >
                {t(`${KEY}.actions.transfer`)}
              </Button>
            </>
          )}
        </div>
      }
    >
      {body}
    </Modal>
  )
}

export default EnrollmentDetailDialog
