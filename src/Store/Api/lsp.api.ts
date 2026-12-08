import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { mockDelay } from '@project/Mocks/AajiAdmin/mockEngine'
import { getLspDashboard } from '@project/Mocks/LspAdmin/dashboardDb'
import type { LspDashboardSummary } from '@project/Types/Features/lsp'

// ─── Tags ─────────────────────────────────────────────────────────────────────

export type LspApiTagType = 'LspDashboard'

const baseQuery = fetchBaseQuery({ baseUrl: '' })

const lspApi = createApi({
  reducerPath: 'lspApi',
  baseQuery,
  tagTypes: ['LspDashboard'] satisfies LspApiTagType[],
  keepUnusedDataFor: 60,

  endpoints: (builder) => ({
    // ── Dashboard (Module 17) ───────────────────────────────────────────────

    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type
    getLspDashboard: builder.query<LspDashboardSummary, void>({
      queryFn: async () => {
        await mockDelay()
        return { data: getLspDashboard() }
      },
      providesTags: [{ type: 'LspDashboard', id: 'SUMMARY' }],
    }),
  }),
})

export const { useGetLspDashboardQuery } = lspApi

export default lspApi
