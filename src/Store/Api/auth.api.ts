import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import type { RootState } from '@project/Store/store'
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
} from '@project/Types/Features/auth'
import type { AppRoleType } from '@project/Types/Features/auth'
import { AppRole } from '@project/Types/Features/auth'
import {
  removeSessionStorage,
  setSessionStorage,
} from '@project/Utils/browserStorage'

// ─── Tag types ────────────────────────────────────────────────────────────────

export type AuthApiTagType = 'AuthSession' | 'AuthUser'

const MOCK_USER: LoginResponse = {
  id: 1,
  username: 'dev.user',
  email: 'dev@example.com',
  firstName: 'Dev',
  lastName: 'User',
  gender: 'male',
  image: '',
  accessToken: 'mock-access-token',
  refreshToken: 'mock-refresh-token',
  refreshTokenExpiryTime: new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString(),
  role: AppRole.ADMIN,
}

const ALL_ROLES = Object.values(AppRole) as AppRoleType[]

/**
 * Mock mode: the part of the email before "@" selects the role,
 * e.g. "director@x.com", "admin@x.com", "agent@x.com", "company_pic@x.com",
 * "finance@x.com", "lsp_admin@x.com", "assessor@x.com" (any password). Other usernames fall back to
 * MOCK_USER's default role.
 */
const resolveMockRole = (username: string): AppRoleType =>
  ALL_ROLES.find(
    (r) => r === (username.split('@')[0] ?? '').trim().toLowerCase()
  ) ?? MOCK_USER.role

/** Simulates network latency for mock responses */
const mockDelay = (ms = 600): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms))

// ─── Base query (required by RTK Query but unused — queryFn handles all calls) ─

const baseQuery = fetchBaseQuery({ baseUrl: '' })

// ─── API slice ────────────────────────────────────────────────────────────────

const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,

  tagTypes: ['AuthSession', 'AuthUser'] satisfies AuthApiTagType[],

  keepUnusedDataFor: 60,

  refetchOnMountOrArgChange: false,
  refetchOnFocus: false,
  refetchOnReconnect: true,

  endpoints: (builder) => ({
    // ── login ────────────────────────────────────────────────────────────────
    //
    // Returns MOCK_USER regardless of credentials (mock mode, no backend).
    // When real API is ready, switch back to `query` + axiosBaseQuery.

    login: builder.mutation<LoginResponse, LoginRequest>({
      queryFn: async (request, { dispatch }) => {
        await mockDelay(600)

        // Simulate invalid credentials for demo purposes
        if (!request.username || !request.password) {
          return {
            error: {
              status: 400,
              message: 'Username and password are required.',
              data: null,
            },
          }
        }

        const data: LoginResponse = {
          ...MOCK_USER,
          username: request.username.split('@')[0] ?? request.username,
          email: request.username,
          role: resolveMockRole(request.username),
        }

        setSessionStorage('authData', data)

        const { setUserLoginData } = await import('../Feature/auth.slice')
        dispatch(setUserLoginData(data))

        return { data }
      },

      invalidatesTags: ['AuthSession'],
    }),

    // ── logout ───────────────────────────────────────────────────────────────

    logout: builder.mutation<undefined, { refreshToken: string }>({
      queryFn: async (_, { dispatch }) => {
        await mockDelay(400)

        const { clearAuthState, resetStore } =
          await import('../Feature/auth.slice')
        dispatch(clearAuthState())
        dispatch(resetStore())
        removeSessionStorage('authData')

        return { data: undefined }
      },

      invalidatesTags: ['AuthSession', 'AuthUser'],
    }),

    // ── getProfile ───────────────────────────────────────────────────────────

    getProfile: builder.query<AuthUser, undefined>({
      queryFn: async (_, { getState }) => {
        await mockDelay(400)

        // Keep the role chosen at login instead of resetting to MOCK_USER's
        const current = (getState() as RootState).auth.userInfo

        const data: AuthUser = {
          id: MOCK_USER.id,
          username: MOCK_USER.username,
          email: MOCK_USER.email,
          firstName: MOCK_USER.firstName,
          lastName: MOCK_USER.lastName,
          gender: MOCK_USER.gender,
          image: MOCK_USER.image,
          role: MOCK_USER.role,
          ...current,
        }

        return { data }
      },

      providesTags: (result) =>
        result
          ? [
              { type: 'AuthUser', id: result.id },
              { type: 'AuthUser', id: 'ME' },
              'AuthSession',
            ]
          : ['AuthSession'],

      keepUnusedDataFor: 300,
    }),

    // ── updateProfile ────────────────────────────────────────────────────────

    updateProfile: builder.mutation<
      AuthUser,
      Partial<AuthUser> & { id: number }
    >({
      queryFn: async ({ id, ...patch }) => {
        await mockDelay(500)

        const data: AuthUser = {
          ...MOCK_USER,
          id,
          ...patch,
        }

        return { data }
      },

      invalidatesTags: (result, _error, arg) =>
        result
          ? [
              { type: 'AuthUser', id: arg.id },
              { type: 'AuthUser', id: 'ME' },
            ]
          : [],
    }),
  }),
})

// ─── Hooks ────────────────────────────────────────────────────────────────────

export const {
  useLoginMutation,
  useLogoutMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useLazyGetProfileQuery,
} = authApi

// ─── Selector utilities ───────────────────────────────────────────────────────

export const selectProfileResult =
  authApi.endpoints.getProfile.select(undefined)

export default authApi
