import activityJson from '@project/Mocks/AajiAdmin/system.activity-logs.list.response.json'
import auditJson from '@project/Mocks/AajiAdmin/system.audit-logs.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type {
  ActivityLogEntry,
  AuditLogEntry,
} from '@project/Types/Features/logs'

/**
 * Read-only copies of the log mock data. Logs have no mutations, so nothing
 * here changes after the first read.
 */
let audit: AuditLogEntry[] | null = null
let activity: ActivityLogEntry[] | null = null

export const getAuditLogsDb = (): AuditLogEntry[] => {
  audit ??= structuredClone(
    (auditJson as unknown as ListResponse<AuditLogEntry>).data
  )
  return audit
}

export const getActivityLogsDb = (): ActivityLogEntry[] => {
  activity ??= structuredClone(
    (activityJson as unknown as ListResponse<ActivityLogEntry>).data
  )
  return activity
}
