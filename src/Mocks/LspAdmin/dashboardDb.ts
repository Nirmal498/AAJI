import dashboardJson from '@project/Mocks/LspAdmin/lsp.dashboard.summary.response.json'
import type { DetailResponse } from '@project/Types/Features/admin'
import type { LspDashboardSummary } from '@project/Types/Features/lsp'

/**
 * LSP Admin dashboard figures. Static for now.
 * Replace with the real endpoint response when the API exists.
 */
export const getLspDashboard = (): LspDashboardSummary =>
  structuredClone(
    (dashboardJson as unknown as DetailResponse<LspDashboardSummary>).data
  )
