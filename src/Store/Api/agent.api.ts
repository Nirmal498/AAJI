import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import type {
  AgentRegistrationForm,
  AgentRegistrationRecord,
} from '@project/Types/Features/agent'

// ─── Tag types ────────────────────────────────────────────────────────────

export type AgentApiTagType = 'AgentRegistration'

// ─── Mock delay ───────────────────────────────────────────────────────────

const mockDelay = (ms = 600): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

// ─── Base query (required by RTK Query — queryFn handles all calls) ───────

const baseQuery = fetchBaseQuery({ baseUrl: '' })

// ─── API slice ────────────────────────────────────────────────────────────

const agentApi = createApi({
  reducerPath: 'agentApi',
  baseQuery,

  tagTypes: ['AgentRegistration'] satisfies AgentApiTagType[],

  keepUnusedDataFor: 60,

  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: true,

  endpoints: (builder) => ({
    // ── Submit Registration ──────────────────────────────────────────

    submitRegistration: builder.mutation<
      AgentRegistrationRecord,
      AgentRegistrationForm
    >({
      queryFn: async (formData, { dispatch }) => {
        await mockDelay(1000)

        const newRecord: AgentRegistrationRecord = {
          id: `reg-${String(Date.now())}`,
          sequenceNumber: 2000 + Math.floor(Math.random() * 1000),
          certificationType: formData.certificationType,
          status: 'submitted',
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          formData,
        }

        const { addRegistration } = await import('../Feature/agent.slice')
        dispatch(addRegistration(newRecord))

        return { data: newRecord }
      },
      invalidatesTags: ['AgentRegistration'],
    }),

    // ── Get Registration Status ──────────────────────────────────────

    getRegistrationStatus: builder.query<
      AgentRegistrationRecord | null,
      string
    >({
      queryFn: async (_id) => {
        await mockDelay(600)
        return { data: null }
      },
      providesTags: (_result, _error, _id) => [
        { type: 'AgentRegistration', id: _id },
      ],
    }),

    // ── Get Registration History ─────────────────────────────────────

    getRegistrationHistory: builder.query<AgentRegistrationRecord[], undefined>(
      {
        queryFn: async () => {
          await mockDelay(600)
          return { data: [] }
        },
        providesTags: ['AgentRegistration'],
      }
    ),

    // ── Update Registration ──────────────────────────────────────────

    updateRegistration: builder.mutation<
      AgentRegistrationRecord,
      { id: string; data: Partial<AgentRegistrationForm> }
    >({
      queryFn: async ({ id, data }, { dispatch }) => {
        await mockDelay(800)

        const updatedRecord: AgentRegistrationRecord = {
          id,
          sequenceNumber: 0,
          certificationType: 'CL',
          status: 'resubmitted',
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          formData: data as AgentRegistrationForm,
        }

        const { updateRegistrationRecord } =
          await import('../Feature/agent.slice')
        dispatch(updateRegistrationRecord(updatedRecord))

        return { data: updatedRecord }
      },
      invalidatesTags: ['AgentRegistration'],
    }),

    // ── Reject Registration ──────────────────────────────────────────

    rejectRegistration: builder.mutation<
      AgentRegistrationRecord,
      { id: string; reason: string }
    >({
      queryFn: async ({ id, reason }, { dispatch }) => {
        await mockDelay(600)

        const rejectedRecord: AgentRegistrationRecord = {
          id,
          sequenceNumber: 0,
          certificationType: 'CL',
          status: 'rejected',
          rejectionReason: reason,
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          formData: {
            certificationType: 'CL',
            personalInfo: {
              sequenceNumber: 0,
              name: '',
              code: '',
              address: '',
              city: '',
              phone: '',
              idCardNumber: '',
              placeOfBirth: '',
              dateOfBirth: '',
              gender: 'male',
              maritalStatus: 'single',
              religion: 'Islam',
              education: 'SD',
            },
            employmentInfo: {
              officeCity: '',
              position: 'T1',
              supervisorName: '',
              companyJoiningDate: '',
              insuranceIndustryDate: '',
              productType: 'Traditional',
              email: '',
            },
            idCardAddress: {
              rt: '',
              rw: '',
              district: '',
              village: '',
              city: '',
              province: '',
            },
            currentAddress: {
              sameAsIdCard: false,
              address: '',
              rt: '',
              rw: '',
              district: '',
              village: '',
              city: '',
              province: '',
            },
            documents: {},
            companyAssociation: {
              companyName: '',
              companyCode: '',
            },
          },
        }

        const { updateRegistrationRecord } =
          await import('../Feature/agent.slice')
        dispatch(updateRegistrationRecord(rejectedRecord))

        return { data: rejectedRecord }
      },
      invalidatesTags: ['AgentRegistration'],
    }),
  }),
})

// ─── Hooks ────────────────────────────────────────────────────────────────

export const {
  useSubmitRegistrationMutation,
  useGetRegistrationStatusQuery,
  useGetRegistrationHistoryQuery,
  useUpdateRegistrationMutation,
  useRejectRegistrationMutation,
} = agentApi

export default agentApi
