import configurationJson from '@project/Mocks/AajiAdmin/system.configuration.response.json'
import type { DetailResponse } from '@project/Types/Features/admin'
import type { SystemConfiguration } from '@project/Types/Features/systemAdmin'

/**
 * In-memory copy of the System Configuration mock data.
 * Saving updates this copy so the UI reflects the change until a page reload.
 * Nothing is persisted.
 */
let db: SystemConfiguration | null = null

export const getConfigurationDb = (): SystemConfiguration => {
  db ??= structuredClone(
    (configurationJson as unknown as DetailResponse<SystemConfiguration>).data
  )
  return db
}
