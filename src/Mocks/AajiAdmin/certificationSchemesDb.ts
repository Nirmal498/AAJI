import certificationSchemesJson from '@project/Mocks/AajiAdmin/master.certification-schemes.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { CertificationScheme } from '@project/Types/Features/masterData'

/** A stored scheme. The level name is joined in when the record is read. */
export type CertificationSchemeRecord = Omit<
  CertificationScheme,
  'competencyLevelName'
>

/**
 * In-memory copy of the Certification Schemes mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: CertificationSchemeRecord[] | null = null

export const getCertificationSchemesDb = (): CertificationSchemeRecord[] => {
  db ??= structuredClone(
    (
      certificationSchemesJson as unknown as ListResponse<CertificationSchemeRecord>
    ).data
  )
  return db
}
