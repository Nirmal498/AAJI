import listJson from '@project/Mocks/LspAdmin/lsp.notifications.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { LspNotification } from '@project/Types/Features/lsp'

/**
 * In-memory copy of the LSP Admin notifications. "Mark all as read" updates
 * this copy until a page reload. Nothing is persisted.
 */
interface NotificationsDb {
  notifications: LspNotification[]
}

let db: NotificationsDb | null = null

export const getNotificationsDb = (): NotificationsDb => {
  db ??= {
    notifications: structuredClone(
      (listJson as unknown as ListResponse<LspNotification>).data
    ),
  }
  return db
}
