import notificationTemplatesJson from '@project/Mocks/AajiAdmin/master.notification-templates.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { NotificationTemplate } from '@project/Types/Features/masterData'

/**
 * In-memory copy of the Notification Templates mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: NotificationTemplate[] | null = null

export const getNotificationTemplatesDb = (): NotificationTemplate[] => {
  db ??= structuredClone(
    (notificationTemplatesJson as unknown as ListResponse<NotificationTemplate>)
      .data
  )
  return db
}
