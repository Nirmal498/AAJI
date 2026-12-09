/**
 * Business rules of Candidate Enrollment (SOW Module 8).
 * The Company PIC raises the request, the LSP Admin approves or rejects it.
 * Statuses are placeholders, see doc/LSP-ADMIN-PANEL-FEATURES.md 4.3.1.
 */
import type { LspEnrollmentStatus } from '@project/Types/Features/lsp'

/** The LSP Admin decides on requests that are waiting for approval. */
export const canDecideEnrollment = (status: LspEnrollmentStatus): boolean =>
  status === 'PENDING_APPROVAL'

/** Shows the first 4 and last 4 digits of the national ID. */
export const maskNik = (nik: string): string =>
  nik.length <= 8
    ? nik
    : `${nik.slice(0, 4)}${'*'.repeat(nik.length - 8)}${nik.slice(-4)}`

/**
 * The invitation goes out automatically on approval. The LSP Admin can send it
 * again while the candidate holds a seat (for example after a failed delivery).
 */
export const canResendInvitation = (status: LspEnrollmentStatus): boolean =>
  status === 'ENROLLED'
