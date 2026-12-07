import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import type {
  AgentGender,
  AgentPosition,
  AgentRegistrationForm,
  AgentRegistrationRecord,
  AgentReligion,
  CertificationType,
  EducationLevel,
  MaritalStatus,
  ProductType,
} from '@project/Types/Features/agent'

// ─── API Request/Response Types ────────────────────────────────────────────

/**
 * Flat registration form structure sent from frontend
 * Matches the RegistrationPage.tsx form fields exactly
 */
export interface AgentRegistrationRequest {
  // Certification & Company
  certificationType: string
  companyPIC: string

  // Personal Information
  name: string
  code: string
  address: string
  city: string
  phone: string
  idCardNumber: string
  placeOfBirth: string
  dateOfBirth: string
  gender: string
  maritalStatus: string
  religion: string
  education: string

  // Employment Information
  officeCity: string
  position: string
  supervisorName: string
  companyJoiningDate: string
  insuranceIndustryDate: string
  productType: string
  email: string

  // ID Card Address
  idCardRt: string
  idCardRw: string
  idCardDistrict: string
  idCardVillage: string
  idCardCity: string
  idCardProvince: string

  // Current Address
  currentAddress: string
  currentRt: string
  currentRw: string
  currentDistrict: string
  currentVillage: string
  currentCity: string
  currentProvince: string

  // Documents (Base64 encoded images)
  idCardImage: string | null
  selfieImage: string | null
  signature: string | null

  // Declaration
  declaration: boolean
}

/**
 * API Response when registration submitted successfully
 */
export interface AgentRegistrationResponse {
  success: boolean
  message: string
  data: {
    registrationId: string
    sequenceNumber: number
    agentCode: string
    agentName: string
    certificationType: CertificationType
    companyName: string
    status: 'pending_approval'
    submittedAt: string
    estimatedApprovalDate: string
    nextSteps: string[]
  }
}

/**
 * API Error response
 */
export interface AgentRegistrationErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, string | string[]>
    timestamp: string
  }
}

/**
 * Registration status response
 */
export interface RegistrationStatusResponse {
  success: boolean
  data: {
    registrationId: string
    sequenceNumber: number
    agentCode: string
    agentName: string
    status: string
    certificationType: CertificationType
    companyName: string
    submittedAt: string
    updatedAt: string
    statusHistory: {
      status: string
      updatedAt: string
      updatedBy: string
      notes?: string
    }[]
  }
}

/**
 * Registration history response
 */
export interface RegistrationHistoryResponse {
  success: boolean
  data: {
    registrationId: string
    sequenceNumber: number
    agentCode: string
    agentName: string
    certificationType: CertificationType
    status: string
    submittedAt: string
    updatedAt: string
  }[]
}

/**
 * Save draft response
 */
export interface SaveDraftResponse {
  success: boolean
  message: string
  data: {
    draftId: string
    savedAt: string
    expiresAt: string
  }
}

// ─── Tag types ────────────────────────────────────────────────────────────

export type AgentApiTagType = 'AgentRegistration' | 'AgentDraft'

// ─── Mock delay ───────────────────────────────────────────────────────────

const mockDelay = (ms = 600): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

// ─── Base query (required by RTK Query — queryFn handles all calls) ───────

const baseQuery = fetchBaseQuery({ baseUrl: '' })

// ─── API slice ────────────────────────────────────────────────────────────

const agentApi = createApi({
  reducerPath: 'agentApi',
  baseQuery,

  tagTypes: ['AgentRegistration', 'AgentDraft'] satisfies AgentApiTagType[],

  keepUnusedDataFor: 60,

  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: true,

  endpoints: (builder) => ({
    // ── Submit Registration ──────────────────────────────────────────

    submitRegistration: builder.mutation<
      AgentRegistrationResponse,
      AgentRegistrationRequest
    >({
      queryFn: async (payload, { dispatch }) => {
        await mockDelay(1200)

        try {
          // Transform flat request into nested form structure
          const formData: AgentRegistrationForm = {
            certificationType: payload.certificationType as CertificationType,
            personalInfo: {
              sequenceNumber: 0,
              name: payload.name,
              code: payload.code,
              address: payload.address,
              city: payload.city,
              phone: payload.phone,
              idCardNumber: payload.idCardNumber,
              placeOfBirth: payload.placeOfBirth,
              dateOfBirth: payload.dateOfBirth,
              gender: (payload.gender || 'male') as AgentGender,
              maritalStatus: (payload.maritalStatus ||
                'single') as MaritalStatus,
              religion: payload.religion as AgentReligion,
              education: payload.education as EducationLevel,
            },
            employmentInfo: {
              officeCity: payload.officeCity,
              position: payload.position as AgentPosition,
              supervisorName: payload.supervisorName,
              companyJoiningDate: payload.companyJoiningDate,
              insuranceIndustryDate: payload.insuranceIndustryDate,
              productType: payload.productType as ProductType,
              email: payload.email,
            },
            idCardAddress: {
              rt: payload.idCardRt,
              rw: payload.idCardRw,
              district: payload.idCardDistrict,
              village: payload.idCardVillage,
              city: payload.idCardCity,
              province: payload.idCardProvince,
            },
            currentAddress: {
              sameAsIdCard: false,
              address: payload.currentAddress,
              rt: payload.currentRt,
              rw: payload.currentRw,
              district: payload.currentDistrict,
              village: payload.currentVillage,
              city: payload.currentCity,
              province: payload.currentProvince,
            },
            documents: {
              idCardImage: payload.idCardImage,
              selfieImage: payload.selfieImage,
              signatureImage: payload.signature,
            },
            companyAssociation: {
              companyName: payload.companyPIC,
              companyCode: payload.companyPIC,
            },
          }

          // Create registration record
          const sequenceNumber = 2000 + Math.floor(Math.random() * 8000)
          const registrationId = `REG-${String(sequenceNumber)}-${String(Date.now()).slice(-6)}`

          const newRecord: AgentRegistrationRecord = {
            id: registrationId,
            sequenceNumber,
            certificationType: payload.certificationType as CertificationType,
            status: 'submitted',
            submittedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            formData,
          }

          // Dispatch to store
          const { addRegistration } = await import('../Feature/agent.slice')
          dispatch(addRegistration(newRecord))

          // Return success response
          const response: AgentRegistrationResponse = {
            success: true,
            message: 'Registration submitted successfully',
            data: {
              registrationId,
              sequenceNumber,
              agentCode: payload.code,
              agentName: payload.name,
              certificationType: payload.certificationType as CertificationType,
              companyName: payload.companyPIC,
              status: 'pending_approval',
              submittedAt: new Date().toISOString(),
              estimatedApprovalDate: new Date(
                Date.now() + 7 * 24 * 60 * 60 * 1000
              ).toISOString(),
              nextSteps: [
                'Your registration has been received',
                'Company PIC will review and approve',
                'AAJI Admin will verify eligibility',
                'You will receive confirmation via email',
              ],
            },
          }

          return { data: response }
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : 'Failed to submit registration'
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: errorMessage,
            },
          }
        }
      },
      invalidatesTags: ['AgentRegistration'],
    }),

    // ── Save Draft ───────────────────────────────────────────────────

    saveDraft: builder.mutation<SaveDraftResponse, AgentRegistrationRequest>({
      queryFn: async (payload, { dispatch }) => {
        await mockDelay(800)

        try {
          const draftId = `DRAFT-${String(Date.now())}`

          // Store draft in Redux
          const { addRegistration } = await import('../Feature/agent.slice')

          const formData: AgentRegistrationForm = {
            certificationType: payload.certificationType as CertificationType,
            personalInfo: {
              sequenceNumber: 0,
              name: payload.name,
              code: payload.code,
              address: payload.address,
              city: payload.city,
              phone: payload.phone,
              idCardNumber: payload.idCardNumber,
              placeOfBirth: payload.placeOfBirth,
              dateOfBirth: payload.dateOfBirth,
              gender: (payload.gender || 'male') as AgentGender,
              maritalStatus: (payload.maritalStatus ||
                'single') as MaritalStatus,
              religion: payload.religion as AgentReligion,
              education: payload.education as EducationLevel,
            },
            employmentInfo: {
              officeCity: payload.officeCity,
              position: payload.position as AgentPosition,
              supervisorName: payload.supervisorName,
              companyJoiningDate: payload.companyJoiningDate,
              insuranceIndustryDate: payload.insuranceIndustryDate,
              productType: payload.productType as ProductType,
              email: payload.email,
            },
            idCardAddress: {
              rt: payload.idCardRt,
              rw: payload.idCardRw,
              district: payload.idCardDistrict,
              village: payload.idCardVillage,
              city: payload.idCardCity,
              province: payload.idCardProvince,
            },
            currentAddress: {
              sameAsIdCard: false,
              address: payload.currentAddress,
              rt: payload.currentRt,
              rw: payload.currentRw,
              district: payload.currentDistrict,
              village: payload.currentVillage,
              city: payload.currentCity,
              province: payload.currentProvince,
            },
            documents: {
              idCardImage: payload.idCardImage,
              selfieImage: payload.selfieImage,
              signatureImage: payload.signature,
            },
            companyAssociation: {
              companyName: payload.companyPIC,
              companyCode: payload.companyPIC,
            },
          }

          const draftRecord: AgentRegistrationRecord = {
            id: draftId,
            sequenceNumber: 0,
            certificationType: payload.certificationType as CertificationType,
            status: 'draft',
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            formData,
          }

          dispatch(addRegistration(draftRecord))

          const response: SaveDraftResponse = {
            success: true,
            message: 'Draft saved successfully',
            data: {
              draftId,
              savedAt: new Date().toISOString(),
              expiresAt: new Date(
                Date.now() + 30 * 24 * 60 * 60 * 1000
              ).toISOString(),
            },
          }

          return { data: response }
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : 'Failed to save draft'
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: errorMessage,
            },
          }
        }
      },
      invalidatesTags: ['AgentDraft'],
    }),

    // ── Get Registration Status ──────────────────────────────────────

    getRegistrationStatus: builder.query<RegistrationStatusResponse, string>({
      queryFn: async (registrationId) => {
        await mockDelay(600)

        const response: RegistrationStatusResponse = {
          success: true,
          data: {
            registrationId,
            sequenceNumber: 2000 + Math.floor(Math.random() * 8000),
            agentCode: 'AG-001',
            agentName: 'John Doe',
            status: 'submitted',
            certificationType: 'CL',
            companyName: 'PT AXA Life Indonesia',
            submittedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            statusHistory: [
              {
                status: 'draft',
                updatedAt: new Date(
                  Date.now() - 2 * 24 * 60 * 60 * 1000
                ).toISOString(),
                updatedBy: 'system',
              },
              {
                status: 'submitted',
                updatedAt: new Date(
                  Date.now() - 1 * 24 * 60 * 60 * 1000
                ).toISOString(),
                updatedBy: 'agent',
              },
            ],
          },
        }

        return { data: response }
      },
      providesTags: (_result, _error, registrationId) => [
        { type: 'AgentRegistration', id: registrationId },
      ],
    }),

    // ── Get Registration History ─────────────────────────────────────

    getRegistrationHistory: builder.query<
      RegistrationHistoryResponse,
      undefined
    >({
      queryFn: async () => {
        await mockDelay(600)

        const response: RegistrationHistoryResponse = {
          success: true,
          data: [
            {
              registrationId: 'REG-2050-123456',
              sequenceNumber: 2050,
              agentCode: 'AG-001',
              agentName: 'John Doe',
              certificationType: 'CL',
              status: 'submitted',
              submittedAt: new Date(
                Date.now() - 7 * 24 * 60 * 60 * 1000
              ).toISOString(),
              updatedAt: new Date(
                Date.now() - 7 * 24 * 60 * 60 * 1000
              ).toISOString(),
            },
          ],
        }

        return { data: response }
      },
      providesTags: ['AgentRegistration'],
    }),

    // ── Get Registration Details ─────────────────────────────────────

    getRegistrationDetails: builder.query<
      {
        success: boolean
        data: AgentRegistrationRecord
      },
      string
    >({
      queryFn: async (registrationId) => {
        await mockDelay(600)

        // Mock data - in production, fetch from backend
        const mockRecord: AgentRegistrationRecord = {
          id: registrationId,
          sequenceNumber: 2000,
          certificationType: 'CL',
          status: 'submitted',
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          formData: {
            certificationType: 'CL',
            personalInfo: {
              sequenceNumber: 2000,
              name: 'John Doe',
              code: 'AG-001',
              address: 'Jl. Sudirman No. 123',
              city: 'Jakarta',
              phone: '081234567890',
              idCardNumber: '3171234567890001',
              placeOfBirth: 'Jakarta',
              dateOfBirth: '1990-05-15',
              gender: 'male',
              maritalStatus: 'married',
              religion: 'Islam',
              education: 'S1',
            },
            employmentInfo: {
              officeCity: 'Jakarta',
              position: 'T1',
              supervisorName: 'Jane Smith',
              companyJoiningDate: '2020-01-15',
              insuranceIndustryDate: '2015-06-01',
              productType: 'Traditional',
              email: 'john.doe@company.com',
            },
            idCardAddress: {
              rt: '001',
              rw: '005',
              district: 'Central Jakarta',
              village: 'Menteng',
              city: 'Jakarta',
              province: 'DKI Jakarta',
            },
            currentAddress: {
              sameAsIdCard: true,
              address: 'Jl. Sudirman No. 123',
              rt: '001',
              rw: '005',
              district: 'Central Jakarta',
              village: 'Menteng',
              city: 'Jakarta',
              province: 'DKI Jakarta',
            },
            documents: {
              idCardImage: null,
              selfieImage: null,
              signatureImage: null,
            },
            companyAssociation: {
              companyName: 'PT AXA Life Indonesia',
              companyCode: 'AXA-001',
            },
          },
        }

        return {
          data: {
            success: true,
            data: mockRecord,
          },
        }
      },
      providesTags: (_result, _error, registrationId) => [
        { type: 'AgentRegistration', id: registrationId },
      ],
    }),

    // ── Update Registration (Resubmit) ───────────────────────────────

    updateRegistration: builder.mutation<
      AgentRegistrationResponse,
      {
        registrationId: string
        payload: AgentRegistrationRequest
      }
    >({
      queryFn: async ({ registrationId, payload }, { dispatch }) => {
        await mockDelay(1000)

        try {
          const formData: AgentRegistrationForm = {
            certificationType: payload.certificationType as CertificationType,
            personalInfo: {
              sequenceNumber: 0,
              name: payload.name,
              code: payload.code,
              address: payload.address,
              city: payload.city,
              phone: payload.phone,
              idCardNumber: payload.idCardNumber,
              placeOfBirth: payload.placeOfBirth,
              dateOfBirth: payload.dateOfBirth,
              gender: (payload.gender || 'male') as AgentGender,
              maritalStatus: (payload.maritalStatus ||
                'single') as MaritalStatus,
              religion: payload.religion as AgentReligion,
              education: payload.education as EducationLevel,
            },
            employmentInfo: {
              officeCity: payload.officeCity,
              position: payload.position as AgentPosition,
              supervisorName: payload.supervisorName,
              companyJoiningDate: payload.companyJoiningDate,
              insuranceIndustryDate: payload.insuranceIndustryDate,
              productType: payload.productType as ProductType,
              email: payload.email,
            },
            idCardAddress: {
              rt: payload.idCardRt,
              rw: payload.idCardRw,
              district: payload.idCardDistrict,
              village: payload.idCardVillage,
              city: payload.idCardCity,
              province: payload.idCardProvince,
            },
            currentAddress: {
              sameAsIdCard: false,
              address: payload.currentAddress,
              rt: payload.currentRt,
              rw: payload.currentRw,
              district: payload.currentDistrict,
              village: payload.currentVillage,
              city: payload.currentCity,
              province: payload.currentProvince,
            },
            documents: {
              idCardImage: payload.idCardImage,
              selfieImage: payload.selfieImage,
              signatureImage: payload.signature,
            },
            companyAssociation: {
              companyName: payload.companyPIC,
              companyCode: payload.companyPIC,
            },
          }

          const updatedRecord: AgentRegistrationRecord = {
            id: registrationId,
            sequenceNumber: 0,
            certificationType: payload.certificationType as CertificationType,
            status: 'resubmitted',
            updatedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            formData,
          }

          const { updateRegistrationRecord } =
            await import('../Feature/agent.slice')
          dispatch(updateRegistrationRecord(updatedRecord))

          const response: AgentRegistrationResponse = {
            success: true,
            message: 'Registration updated successfully',
            data: {
              registrationId,
              sequenceNumber: 0,
              agentCode: payload.code,
              agentName: payload.name,
              certificationType: payload.certificationType as CertificationType,
              companyName: payload.companyPIC,
              status: 'pending_approval',
              submittedAt: new Date().toISOString(),
              estimatedApprovalDate: new Date(
                Date.now() + 7 * 24 * 60 * 60 * 1000
              ).toISOString(),
              nextSteps: [
                'Updated registration received',
                'Company PIC will re-review',
                'AAJI Admin will re-verify',
                'Confirmation will be sent via email',
              ],
            },
          }

          return { data: response }
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : 'Failed to update registration'
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: errorMessage,
            },
          }
        }
      },
      invalidatesTags: ['AgentRegistration'],
    }),

    // ── Reject Registration ──────────────────────────────────────────

    rejectRegistration: builder.mutation<
      AgentRegistrationResponse,
      {
        registrationId: string
        reason: string
      }
    >({
      queryFn: async ({ registrationId, reason }, { dispatch }) => {
        await mockDelay(600)

        const rejectedRecord: AgentRegistrationRecord = {
          id: registrationId,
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

        const response: AgentRegistrationResponse = {
          success: true,
          message: 'Registration rejected',
          data: {
            registrationId,
            sequenceNumber: 0,
            agentCode: '',
            agentName: '',
            certificationType: 'CL',
            companyName: '',
            status: 'pending_approval',
            submittedAt: new Date().toISOString(),
            estimatedApprovalDate: new Date().toISOString(),
            nextSteps: [
              `Reason: ${reason}`,
              'Please correct the issues and resubmit',
            ],
          },
        }

        return { data: response }
      },
      invalidatesTags: ['AgentRegistration'],
    }),
  }),
})

// ─── Hooks ────────────────────────────────────────────────────────────────

export const {
  useSubmitRegistrationMutation,
  useSaveDraftMutation,
  useGetRegistrationStatusQuery,
  useGetRegistrationHistoryQuery,
  useGetRegistrationDetailsQuery,
  useUpdateRegistrationMutation,
  useRejectRegistrationMutation,
} = agentApi

export default agentApi
