import detailJson from '@project/Mocks/AajiAdmin/eligibility.detail.response.json'
import historyJson from '@project/Mocks/AajiAdmin/eligibility.history.response.json'
import listJson from '@project/Mocks/AajiAdmin/eligibility.list.response.json'
import picDetailJson from '@project/Mocks/CompanyPic/eligibility.pic-company.detail.response.json'
import picHistoryJson from '@project/Mocks/CompanyPic/eligibility.pic-company.history.response.json'
import picListJson from '@project/Mocks/CompanyPic/eligibility.pic-company.list.response.json'
import type {
  AgentApprovalDetail,
  DetailResponse,
  EligibilityDetail,
  EligibilityHistoryItem,
  EligibilityListItem,
  ListResponse,
} from '@project/Types/Features/admin'

/**
 * In-memory copy of the Eligibility mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
interface EligibilityDb {
  list: EligibilityListItem[]
  details: Record<string, EligibilityDetail>
  history: Record<string, EligibilityHistoryItem[]>
}

let db: EligibilityDb | null = null

export const getEligibilityDb = (): EligibilityDb => {
  if (!db) {
    db = {
      list: structuredClone(
        (listJson as unknown as ListResponse<EligibilityListItem>).data
      ),
      details: structuredClone(
        (
          detailJson as unknown as DetailResponse<
            Record<string, EligibilityDetail>
          >
        ).data
      ),
      history: structuredClone(
        (
          historyJson as unknown as DetailResponse<
            Record<string, EligibilityHistoryItem[]>
          >
        ).data
      ),
    }
    // Eligibility cases of the Company PIC's approved agents (see
    // Mocks/CompanyPic/eligibility.pic-company.*.response.json).
    db.list.push(
      ...structuredClone(
        (picListJson as unknown as ListResponse<EligibilityListItem>).data
      )
    )
    Object.assign(
      db.details,
      structuredClone(
        (
          picDetailJson as unknown as DetailResponse<
            Record<string, EligibilityDetail>
          >
        ).data
      )
    )
    Object.assign(
      db.history,
      structuredClone(
        (
          picHistoryJson as unknown as DetailResponse<
            Record<string, EligibilityHistoryItem[]>
          >
        ).data
      )
    )
  }
  return db
}

/**
 * Opens the eligibility case of an agent the AAJI Admin just approved
 * (SOW Module 3 → 5 → 6). The case waits for the AAJI Finance fee deduction
 * (financial verification PENDING) before eligibility can be confirmed.
 * Does nothing when the agent already has a case.
 */
export const openEligibilityCase = (agent: AgentApprovalDetail): void => {
  const db = getEligibilityDb()
  if (db.details[agent.id]) return
  const row: EligibilityListItem = {
    id: agent.id,
    sequenceNumber: agent.sequenceNumber,
    fullName: agent.fullName,
    agentCode: agent.agentCode,
    nik: agent.nik,
    companyId: agent.companyId,
    companyName: agent.companyName,
    scheme: agent.scheme,
    classification: agent.classification,
    picApproval: { status: agent.picApproval.status },
    adminApproval: { status: agent.adminApproval.status },
    financialVerificationStatus: 'PENDING',
    eligibilityStatus: 'PENDING',
  }
  db.list.push(row)
  db.details[agent.id] = {
    ...structuredClone(row),
    formTrack: agent.formTrack,
    officeCity: agent.officeCity,
    position: agent.position,
    productType: agent.productType,
    picApproval: structuredClone(agent.picApproval),
    adminApproval: structuredClone(agent.adminApproval),
    eligibilityDecision: { decidedBy: null, decidedAt: null, comment: null },
  }
  db.history[agent.id] ??= []
}
