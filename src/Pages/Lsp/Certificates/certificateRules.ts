import type { LspCertificateStatus } from '@project/Types/Features/lsp'

/**
 * A certificate can be downloaded or emailed once it is issued.
 * Pending sign-off has no number or PDF yet. A revoked one is no longer valid.
 * (Placeholder rule. Revocation handling is an open question, QID-064.)
 */
export const canDeliverCertificate = (status: LspCertificateStatus): boolean =>
  status === 'ISSUED' || status === 'EMAILED'
