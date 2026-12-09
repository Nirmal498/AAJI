import type React from 'react'

import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { Modal } from '@project/Components/Common/Modal'
import { useAppTranslation } from '@project/i18n'
import type { LspCertificateListItem } from '@project/Types/Features/lsp'
import { formatDisplayDate } from '@project/Utils/dateUtils'

import CertificateEmailLogTable from './CertificateEmailLogTable'
import CertificateHistoryTable from './CertificateHistoryTable'

const KEY = 'lsp.certificates'

interface CertificateDetailDialogProps {
  /** `null` closes the dialog */
  target: LspCertificateListItem | null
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

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <section className="mt-5">
    <h3 className="mb-2 text-sm font-semibold text-gray-900">{title}</h3>
    {children}
  </section>
)

/** Certificate summary, verification link, history and email log. */
const CertificateDetailDialog: React.FC<CertificateDetailDialogProps> = ({
  target,
  onClose,
}) => {
  const { t } = useAppTranslation()

  return (
    <Modal
      isOpen={target !== null}
      onClose={onClose}
      title={t(`${KEY}.detail.title`)}
      size="4xl"
      footer={
        <div className="flex justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            {t('admin.common.close')}
          </Button>
        </div>
      }
    >
      {target && (
        <div>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Field label={t(`${KEY}.columns.certificateNo`)}>
              {target.certificateNo ?? t(`${KEY}.notIssued`)}
            </Field>
            <Field label={t(`${KEY}.columns.fullName`)}>
              {target.fullName}
            </Field>
            <Field label={t(`${KEY}.detail.agentCode`)}>
              {target.agentCode}
            </Field>
            <Field label={t(`${KEY}.columns.companyName`)}>
              {target.companyName}
            </Field>
            <Field label={t(`${KEY}.columns.scheme`)}>{target.scheme}</Field>
            <Field label={t(`${KEY}.columns.result`)}>
              <StatusBadge status={target.result} />
            </Field>
            <Field label={t(`${KEY}.columns.issuedAt`)}>
              {target.issuedAt
                ? formatDisplayDate(target.issuedAt)
                : t(`${KEY}.notIssued`)}
            </Field>
            <Field label={t(`${KEY}.columns.validUntil`)}>
              {target.validUntil
                ? formatDisplayDate(target.validUntil)
                : t(`${KEY}.validUntilTbc`)}
            </Field>
            <Field label={t(`${KEY}.columns.status`)}>
              <StatusBadge status={target.status} />
            </Field>
          </dl>

          <Section title={t(`${KEY}.detail.verification`)}>
            <p className="text-sm text-gray-600">
              {t(`${KEY}.detail.verificationHint`)}
            </p>
            <p className="mt-2 text-sm break-all text-gray-900">
              <span className="font-medium">
                {t(`${KEY}.detail.verificationUrl`)}:{' '}
              </span>
              {target.verificationUrl ??
                t(`${KEY}.detail.verificationUnavailable`)}
            </p>
          </Section>

          <Section title={t(`${KEY}.detail.history`)}>
            <CertificateHistoryTable id={target.id} />
          </Section>

          <Section title={t(`${KEY}.detail.emailLog`)}>
            <CertificateEmailLogTable id={target.id} />
          </Section>
        </div>
      )}
    </Modal>
  )
}

export default CertificateDetailDialog
