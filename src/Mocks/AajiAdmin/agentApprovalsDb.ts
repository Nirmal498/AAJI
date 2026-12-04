import detailJson from '@project/Mocks/AajiAdmin/agent-approvals.detail.response.json'
import historyJson from '@project/Mocks/AajiAdmin/agent-approvals.history.response.json'
import listJson from '@project/Mocks/AajiAdmin/agent-approvals.list.response.json'
import type {
  AgentApprovalDetail,
  AgentApprovalListItem,
  ApprovalHistoryItem,
  DetailResponse,
  ListResponse,
} from '@project/Types/Features/admin'

/**
 * In-memory copy of the Agent Approvals mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface AgentApprovalsDb {
  list: AgentApprovalListItem[]
  details: Record<string, AgentApprovalDetail>
  history: Record<string, ApprovalHistoryItem[]>
}

let db: AgentApprovalsDb | null = null

export const getAgentApprovalsDb = (): AgentApprovalsDb => {
  db ??= {
    list: structuredClone(
      (listJson as unknown as ListResponse<AgentApprovalListItem>).data
    ),
    details: structuredClone(
      (
        detailJson as unknown as DetailResponse<
          Record<string, AgentApprovalDetail>
        >
      ).data
    ),
    history: structuredClone(
      (
        historyJson as unknown as DetailResponse<
          Record<string, ApprovalHistoryItem[]>
        >
      ).data
    ),
  }
  return db
}
