import competencyLevelsJson from '@project/Mocks/AajiAdmin/master.competency-levels.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { CompetencyLevel } from '@project/Types/Features/masterData'

/**
 * In-memory copy of the Competency Levels mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: CompetencyLevel[] | null = null

export const getCompetencyLevelsDb = (): CompetencyLevel[] => {
  db ??= structuredClone(
    (competencyLevelsJson as unknown as ListResponse<CompetencyLevel>).data
  )
  return db
}
