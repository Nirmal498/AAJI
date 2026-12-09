import listJson from '@project/Mocks/LspAdmin/lsp.candidates.list.response.json'
import timelineJson from '@project/Mocks/LspAdmin/lsp.candidates.timeline.response.json'
import type {
  DetailResponse,
  ListResponse,
} from '@project/Types/Features/admin'
import type {
  LspCandidateListItem,
  LspTimelineStep,
} from '@project/Types/Features/lsp'

/**
 * In-memory copy of the Candidate Tracking mock data.
 * The module is read-only (the LSP Admin only monitors), so nothing mutates it.
 */
interface CandidatesDb {
  candidates: LspCandidateListItem[]
  timelines: Record<string, LspTimelineStep[]>
}

let db: CandidatesDb | null = null

export const getCandidatesDb = (): CandidatesDb => {
  db ??= {
    candidates: structuredClone(
      (listJson as unknown as ListResponse<LspCandidateListItem>).data
    ),
    timelines: structuredClone(
      (
        timelineJson as unknown as DetailResponse<
          Record<string, LspTimelineStep[]>
        >
      ).data
    ),
  }
  return db
}
