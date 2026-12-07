import emailTemplatesJson from '@project/Mocks/AajiAdmin/master.email-templates.list.response.json'
import type { ListResponse } from '@project/Types/Features/admin'
import type { EmailTemplate } from '@project/Types/Features/masterData'

/**
 * In-memory copy of the Email Templates mock data.
 * Mutations update this copy so the UI reflects changes until a page reload.
 * Nothing is persisted.
 */
let db: EmailTemplate[] | null = null

export const getEmailTemplatesDb = (): EmailTemplate[] => {
  db ??= structuredClone(
    (emailTemplatesJson as unknown as ListResponse<EmailTemplate>).data
  )
  return db
}
