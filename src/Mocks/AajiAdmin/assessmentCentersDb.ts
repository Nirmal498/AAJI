import assessmentCentersJson from '@project/Mocks/AajiAdmin/master.assessment-centers.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { AssessmentCenter } from '@project/Types/Features/masterData'

/**
 * In-memory copy of the Assessment Centers mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: AssessmentCenter[] | null = null

export const getAssessmentCentersDb = (): AssessmentCenter[] => {
  db ??= structuredClone(
    (assessmentCentersJson as unknown as ListResponse<AssessmentCenter>).data
  )
  return db
}
