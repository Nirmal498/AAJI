import emailLogJson from '@project/Mocks/LspAdmin/lsp.certificates.email-log.response.json'
import historyJson from '@project/Mocks/LspAdmin/lsp.certificates.history.response.json'
import listJson from '@project/Mocks/LspAdmin/lsp.certificates.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type {
  LspCertificateEmailLogItem,
  LspCertificateHistoryItem,
  LspCertificateListItem,
} from '@project/Types/Features/lsp'

/**
 * In-memory copy of the certificate register. Resending a certificate adds a
 * history row and an email log row until a page reload. Nothing is persisted.
 */
interface CertificatesDb {
  certificates: LspCertificateListItem[]
  /** Certificate id to its history, newest first */
  history: Record<string, LspCertificateHistoryItem[]>
  /** Certificate id to its email log, newest first */
  emailLog: Record<string, LspCertificateEmailLogItem[]>
}

let db: CertificatesDb | null = null

export const getCertificatesDb = (): CertificatesDb => {
  db ??= {
    certificates: structuredClone(
      (listJson as unknown as ListResponse<LspCertificateListItem>).data
    ),
    history: structuredClone(
      historyJson as unknown as Record<string, LspCertificateHistoryItem[]>
    ),
    emailLog: structuredClone(
      emailLogJson as unknown as Record<string, LspCertificateEmailLogItem[]>
    ),
  }
  return db
}
