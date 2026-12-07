import { getAgentApprovalsDb } from '@project/Mocks/AajiAdmin/agentApprovalsDb'
import { PIC_COMPANY_ID } from '@project/Mocks/CompanyPic/constants'
import type {
  AgentApprovalDetail,
  AgentApprovalListItem,
} from '@project/Types/Features/admin'
import type {
  CompanyPicAgentApprovalDetail,
  CompanyPicAgentApprovalListItem,
} from '@project/Types/Features/companyPic'

/**
 * The Company PIC works on the same registrations as the AAJI Admin
 * (`getAgentApprovalsDb`), limited to the PIC's own company. Nothing is copied,
 * so a PIC decision is immediately what the Admin sees.
 *
 * When the backend exists, the company scope comes from the signed-in PIC and
 * these helpers disappear.
 */

/** Admin rows that belong to the PIC's company (live references). */
export const getOwnAgentRows = (): AgentApprovalListItem[] =>
  getAgentApprovalsDb().list.filter((row) => row.companyId === PIC_COMPANY_ID)

/** Live Admin records for one agent, or `null` if it is not in the PIC's company. */
export const findOwnAgent = (
  id: string
): { row: AgentApprovalListItem; detail: AgentApprovalDetail } | null => {
  const db = getAgentApprovalsDb()
  const row = db.list.find(
    (item) => item.id === id && item.companyId === PIC_COMPANY_ID
  )
  const detail = db.details[id]
  return row && detail ? { row, detail } : null
}

export const toPicListItem = ({
  companyId: _companyId,
  companyName: _companyName,
  ...rest
}: AgentApprovalListItem): CompanyPicAgentApprovalListItem => rest

export const toPicDetail = ({
  companyId: _companyId,
  companyName: _companyName,
  ...rest
}: AgentApprovalDetail): CompanyPicAgentApprovalDetail => rest
