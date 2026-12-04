/** Supported gender values from the API */
export type AuthGender = 'male' | 'female' | 'other'

// ─── Roles ────────────────────────────────────────────────────────────────────

/**
 * All application roles as a const object.
 * Roles mapped to actual AAJI Certification Platform requirements.
 * Add new roles here — TypeScript propagates the change everywhere.
 */
export const AppRole = {
  // AAJI Roles (from SOW - exactly 7 roles)
  DIRECTOR: 'director', // Digital sign-off for Berita Acara Pleno / Minutes and Recommendation Letter
  ADMIN: 'admin', // Candidate approval, eligibility and workflow oversight
  AGENT: 'agent', // Complete assigned forms, upload evidence, participate in assessments, download certificates
  COMPANY_PIC: 'company_pic', // Enroll candidates, monitor assessment progress
  FINANCE: 'finance', // Deposit verification, deduction, invoicing and CORTAX processing
  LSP_ADMIN: 'lsp_admin', // Schedule assessments, verify forms, manage certification workflow
  ASSESSOR: 'assessor', // Review evidence, conduct assessments, complete evaluations
} as const

export type AppRoleType = (typeof AppRole)[keyof typeof AppRole]

export interface LoginRequest {
  username: string
  password: string
  expiresInMins: number
}

export interface AuthUser {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  gender: AuthGender
  image: string
  role: AppRoleType
}

/**
 * Token fields as returned by the API.
 * `refreshTokenExpiryTime` is optional because some endpoints omit it.
 */
export interface AuthTokens {
  accessToken: string
  refreshToken: string
  refreshTokenExpiryTime?: string
}

/** Full login response = user info + tokens */
export type LoginResponse = AuthUser & AuthTokens

/**
 * Normalized token state stored in Redux.
 * `refreshTokenExpiryTime` is always a string here (empty string = not set).
 */
export interface AuthTokensNormalized {
  accessToken: string
  refreshToken: string
  refreshTokenExpiryTime: string
}
