import { useState } from 'react'

import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowLeftRight, XCircle } from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { useAppTranslation } from '@project/i18n'
import {
  AppPaths,
  companyPicCandidateEnrollmentTransferPath,
} from '@project/Routes/paths'
import { useGetEnrollmentQuery } from '@project/Store/Api/companyPic.api'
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

import CancelDialog from './CancelDialog'
import { enrollmentErrorMessage } from './enrollmentErrors'

const KEY = 'companyPic.candidateEnrollment'

/**
 * Enrollment details as a page, like the other detail views. History is the
 * same one the LSP Admin sees. Transfer opens its own page; cancel asks for a
 * reason in a dialog.
 */
const EnrollmentDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [isCancelling, setIsCancelling] = useState(false)
  const {
    data: detail,
    isLoading,
    error,
  } = useGetEnrollmentQuery(id, { refetchOnMountOrArgChange: true })

  const backLink = (
    <Link
      to={AppPaths.COMPANY_PIC_CANDIDATE_ENROLLMENT}
      className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t(`${KEY}.back`)}
    </Link>
  )

  if (isLoading) {
    return (
      <div aria-busy="true">
        {backLink}
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-64 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    )
  }

  if (!detail) {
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

  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  return (
    <div>
      {backLink}

      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {detail.fullName}
          </h1>
          <p className="mt-0.5 text-sm text-gray-600">
            {detail.agentCode} · {detail.enrollmentNo}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600">
            <StatusBadge status={detail.status} />
            {detail.waitlistPosition !== null && (
              <span>
                {t(`${KEY}.waitlistPosition`, {
                  position: detail.waitlistPosition,
                })}
              </span>
            )}
          </div>
          <p className="mt-2 max-w-2xl text-sm text-gray-600">
            {t(`${KEY}.statusHelp.${detail.status}`)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            disabled={!detail.changeable}
            title={
              detail.changeable ? undefined : t(`${KEY}.rowActions.locked`)
            }
            onClick={() => {
              void navigate(
                companyPicCandidateEnrollmentTransferPath(detail.id)
              )
            }}
          >
            <ArrowLeftRight className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.actions.transfer`)}
          </Button>
          <Button
            size="sm"
            variant="danger"
            disabled={!detail.changeable}
            title={
              detail.changeable ? undefined : t(`${KEY}.rowActions.locked`)
            }
            onClick={() => {
              setIsCancelling(true)
            }}
          >
            <XCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.actions.cancel`)}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <SectionCard title={t(`${KEY}.detail.sections.assessment`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.table.schedule`),
                  value: `${detail.scheduleCode} · ${detail.scheduleName}`,
                  wide: true,
                },
                {
                  label: t(`${KEY}.detail.session`),
                  value: detail.sessionName,
                },
                {
                  label: t(`${KEY}.detail.dateTime`),
                  value: detail.sessionDate
                    ? `${formatDisplayDate(detail.sessionDate)} · ${detail.startTime ?? ''}–${detail.endTime ?? ''}`
                    : null,
                },
                {
                  label: t(`${KEY}.detail.mode`),
                  value: detail.mode ? t(`${KEY}.mode.${detail.mode}`) : null,
                },
                {
                  label: t(`${KEY}.detail.venue`),
                  value:
                    detail.mode === 'ONLINE'
                      ? (detail.meeting?.joinUrl ??
                        t(`${KEY}.detail.meetingLater`))
                      : [detail.venueName, detail.venueAddress]
                          .filter(Boolean)
                          .join(', '),
                  wide: true,
                },
                {
                  label: t(`${KEY}.table.assessor`),
                  value: detail.sessionId
                    ? detail.assessorNames.length > 0
                      ? detail.assessorNames.join(', ')
                      : t(`${KEY}.assessorsPending`)
                    : null,
                  wide: true,
                },
              ]}
            />
          </SectionCard>

          <SectionCard title={t(`${KEY}.detail.history`)}>
            {detail.history.length === 0 ? (
              <p className="text-sm text-gray-600">
                {t(`${KEY}.detail.noHistory`)}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className={th}>{t(`${KEY}.history.date`)}</th>
                      <th className={th}>{t(`${KEY}.history.action`)}</th>
                      <th className={th}>{t(`${KEY}.history.performedBy`)}</th>
                      <th className={th}>{t(`${KEY}.history.toStatus`)}</th>
                      <th className={th}>{t(`${KEY}.history.comment`)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.history.map((item) => (
                      <tr
                        key={item.id}
                        className="border-b border-gray-100 align-top"
                      >
                        <td className="px-3 py-2 text-sm whitespace-nowrap text-gray-800">
                          {formatDisplayDateTime(item.date)}
                        </td>
                        <td className="px-3 py-2 text-sm text-gray-800">
                          {lspLabel(
                            t,
                            LSP_ENROLLMENT_HISTORY_ACTION_LABELS,
                            item.action
                          )}
                        </td>
                        <td className="px-3 py-2 text-sm text-gray-800">
                          {item.performedBy}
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
            )}
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title={t(`${KEY}.detail.sections.agent`)}>
            <FieldList
              columns={2}
              items={[
                { label: t(`${KEY}.table.agent`), value: detail.fullName },
                {
                  label: t(`${KEY}.detail.agentCode`),
                  value: detail.agentCode,
                },
                { label: t(`${KEY}.detail.nik`), value: detail.nik },
                {
                  label: t(`${KEY}.table.formTrack`),
                  value: `${detail.scheme} · ${labelOf(t, FORM_TRACK_LABELS, detail.formTrack)}`,
                },
              ]}
            />
          </SectionCard>
          <SectionCard title={t(`${KEY}.detail.sections.request`)}>
            <FieldList
              columns={2}
              items={[
                {
                  label: t(`${KEY}.detail.enrollmentNo`),
                  value: detail.enrollmentNo,
                },
                {
                  label: t(`${KEY}.detail.enrolledBy`),
                  value: `${detail.enrolledBy.name} (${lspLabel(t, LSP_ENROLLED_BY_ROLE_LABELS, detail.enrolledBy.role)})`,
                  wide: true,
                },
                {
                  label: t(`${KEY}.table.enrolledAt`),
                  value: formatDisplayDateTime(detail.enrolledAt),
                },
                {
                  label: t(`${KEY}.detail.cancellationReason`),
                  value: detail.cancellationReason,
                  wide: true,
                },
              ]}
            />
          </SectionCard>
        </div>
      </div>

      {isCancelling && (
        <CancelDialog
          enrollment={detail}
          onClose={() => {
            setIsCancelling(false)
          }}
        />
      )}
    </div>
  )
}

export default EnrollmentDetailPage
