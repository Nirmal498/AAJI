import type React from 'react'

import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import Loader from '@project/Components/Common/Loader'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import { useGetLspEnrollmentHistoryQuery } from '@project/Store/Api/lsp.api'
import type { LspEnrollmentListItem } from '@project/Types/Features/lsp'
import { FORM_TRACK_LABELS, labelOf } from '@project/Utils/adminLookups'
import {
  formatDisplayDate,
  formatDisplayDateTime,
} from '@project/Utils/dateUtils'
import {
  LSP_ENROLLED_BY_ROLE_LABELS,
  LSP_ENROLLMENT_HISTORY_ACTION_LABELS,
  lspLabel,
} from '@project/Utils/lspLookups'

import { maskNik } from './enrollmentRules'

const KEY = 'lsp.enrollments'

interface EnrollmentViewDialogProps {
  /** `null` closes the dialog */
  enrollment: LspEnrollmentListItem | null
  onClose: () => void
}

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <div>
    <dt className="text-xs font-semibold tracking-wide text-gray-500 uppercase">
      {label}
    </dt>
    <dd className="mt-0.5 text-sm text-gray-900">{children}</dd>
  </div>
)

const EnrollmentHistory: React.FC<{ id: string }> = ({ id }) => {
  const { t } = useAppTranslation()
  const { data = [], isLoading, isError } = useGetLspEnrollmentHistoryQuery(id)
  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  if (isLoading) {
    return (
      <div className="flex justify-center py-4 text-primary-600">
        <Loader size="md" />
      </div>
    )
  }
  if (isError) {
    return (
      <p role="alert" className="text-sm text-danger-800">
        {t(`${KEY}.errors.loadHistory`)}
      </p>
    )
  }
  if (data.length === 0) {
    return <p className="text-sm text-gray-600">{t(`${KEY}.history.empty`)}</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={th}>{t(`${KEY}.history.columns.date`)}</th>
            <th className={th}>{t(`${KEY}.history.columns.action`)}</th>
            <th className={th}>{t(`${KEY}.history.columns.performedBy`)}</th>
            <th className={th}>{t(`${KEY}.history.columns.fromStatus`)}</th>
            <th className={th}>{t(`${KEY}.history.columns.toStatus`)}</th>
            <th className={th}>{t(`${KEY}.history.columns.comment`)}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border-b border-gray-100 align-top">
              <td className="px-3 py-2 text-sm whitespace-nowrap text-gray-800">
                {formatDisplayDateTime(item.date)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {lspLabel(t, LSP_ENROLLMENT_HISTORY_ACTION_LABELS, item.action)}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {item.performedBy}
              </td>
              <td className="px-3 py-2 text-sm">
                {item.fromStatus ? (
                  <StatusBadge status={item.fromStatus} />
                ) : (
                  '–'
                )}
              </td>
              <td className="px-3 py-2 text-sm">
                <StatusBadge status={item.toStatus} />
              </td>
              <td className="px-3 py-2 text-sm text-gray-700">
                {item.comment ?? '–'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Read-only view of one enrollment with its status history. */
const EnrollmentViewDialog: React.FC<EnrollmentViewDialogProps> = ({
  enrollment,
  onClose,
}) => {
  const { t } = useAppTranslation()

  return (
    <Modal
      isOpen={enrollment !== null}
      onClose={onClose}
      title={t(`${KEY}.viewDialog.title`)}
      size="4xl"
      footer={
        <div className="flex justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t('admin.common.close')}
          </Button>
        </div>
      }
    >
      {enrollment && (
        <div>
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label={t(`${KEY}.columns.enrollmentNo`)}>
              <span className="font-mono text-xs">
                {enrollment.enrollmentNo}
              </span>
            </Field>
            <Field label={t(`${KEY}.columns.fullName`)}>
              {enrollment.fullName}
            </Field>
            <Field label={t(`${KEY}.columns.agentCode`)}>
              {enrollment.agentCode}
            </Field>
            <Field label={t(`${KEY}.columns.nik`)}>
              <span className="font-mono text-xs">
                {maskNik(enrollment.nik)}
              </span>
            </Field>
            <Field label={t(`${KEY}.columns.companyName`)}>
              {enrollment.companyName}
            </Field>
            <Field label={t(`${KEY}.columns.scheme`)}>
              {enrollment.scheme}
            </Field>
            <Field label={t(`${KEY}.columns.formTrack`)}>
              {labelOf(t, FORM_TRACK_LABELS, enrollment.formTrack)}
            </Field>
            <Field label={t(`${KEY}.columns.scheduleCode`)}>
              {enrollment.scheduleCode} - {enrollment.scheduleName}
            </Field>
            <Field label={t(`${KEY}.columns.sessionName`)}>
              {enrollment.sessionName}
            </Field>
            <Field label={t(`${KEY}.columns.sessionDate`)}>
              {formatDisplayDate(enrollment.sessionDate)}
            </Field>
            <Field label={t(`${KEY}.columns.enrolledBy`)}>
              {enrollment.enrolledBy.name} (
              {lspLabel(
                t,
                LSP_ENROLLED_BY_ROLE_LABELS,
                enrollment.enrolledBy.role
              )}
              )
            </Field>
            <Field label={t(`${KEY}.viewDialog.enrolledAt`)}>
              {formatDisplayDateTime(enrollment.enrolledAt)}
            </Field>
            <Field label={t(`${KEY}.columns.enrollmentStatus`)}>
              <StatusBadge status={enrollment.enrollmentStatus} />
            </Field>
            <Field label={t(`${KEY}.columns.invitationStatus`)}>
              {enrollment.invitationStatus ? (
                <StatusBadge status={enrollment.invitationStatus} />
              ) : (
                '–'
              )}
            </Field>
            <Field label={t(`${KEY}.viewDialog.invitationSentAt`)}>
              {formatDisplayDateTime(enrollment.invitationSentAt)}
            </Field>
          </dl>
          <h3 className="mt-6 mb-2 text-sm font-semibold text-gray-900">
            {t(`${KEY}.history.title`)}
          </h3>
          <EnrollmentHistory id={enrollment.id} />
        </div>
      )}
    </Modal>
  )
}

export default EnrollmentViewDialog
