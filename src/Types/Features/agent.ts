// ─── Section A: Personal Information (Fields 1-13) ───────────────────────
export type CertificationType = 'CL' | 'JK3' | 'JK4' | 'Portfolio'

/** Agent position levels */
export type AgentPosition = 'T1' | 'T2' | 'M1' | 'M2'

/** Product type options */
export type ProductType =
  'Traditional' | 'Unit Link' | 'Limited' | 'Bancassurance'

/** Registration status values */
export type RegistrationStatus =
  | 'draft'
  | 'pending'
  | 'submitted'
  | 'under_review'
  | 'approved'
  | 'rejected'
  | 'resubmitted'

/** Gender values */
export type AgentGender = 'male' | 'female'

/** Marital status values */
export type MaritalStatus = 'single' | 'married'

/** Religion values */
export type AgentReligion =
  | 'Islam'
  | 'Protestant Christianity'
  | 'Catholic Christianity'
  | 'Hinduism'
  | 'Buddhism'
  | 'Other'

/** Education level codes */
export type EducationLevel =
  'SD' | 'SLTP' | 'SLTA' | 'D1' | 'D2' | 'D3' | 'D4' | 'S1' | 'S2' | 'S3'

// ─── Section A: Personal Information (Fields 1-13) ───────────────────────

export interface PersonalInfo {
  sequenceNumber: number
  name: string
  code: string
  address: string
  city: string
  phone: string
  idCardNumber: string
  placeOfBirth: string
  dateOfBirth: string
  gender: AgentGender
  maritalStatus: MaritalStatus
  religion: AgentReligion
  education: EducationLevel
}

// ─── Section B: Employment and Company Information (Fields 14-20) ─────────

export interface EmploymentInfo {
  officeCity: string
  position: AgentPosition
  supervisorName: string
  companyJoiningDate: string
  insuranceIndustryDate: string
  productType: ProductType
  email: string
}

// ─── Section C: National ID Card Address Information (Fields 21-26) ───────

export interface IdCardAddress {
  rt: string
  rw: string
  district: string
  village: string
  city: string
  province: string
}

// ─── Section D: Current Residential Address (Fields 27-33) ────────────────

export interface CurrentAddress {
  sameAsIdCard: boolean
  address: string
  rt: string
  rw: string
  district: string
  village: string
  city: string
  province: string
}

// ─── Documents ────────────────────────────────────────────────────────────

export interface RegistrationDocuments {
  idCardImage?: string | File | null
  selfieImage?: string | File | null
  signatureImage?: string | File | null
}

// ─── OCR Data ─────────────────────────────────────────────────────────────

export interface OcrExtractionResult {
  extractedName: string
  extractedIdCardNumber: string
  extractedAddress: string
  extractedCity: string
  extractedProvince: string
  confidence: number
}

// ─── Company Association ──────────────────────────────────────────────────

export interface CompanyAssociation {
  companyName: string
  companyCode: string
}

// ─── Full Registration Form Data ──────────────────────────────────────────

export interface AgentRegistrationForm {
  certificationType: CertificationType
  personalInfo: PersonalInfo
  employmentInfo: EmploymentInfo
  idCardAddress: IdCardAddress
  currentAddress: CurrentAddress
  documents: RegistrationDocuments
  ocrData?: OcrExtractionResult
  companyAssociation: CompanyAssociation
}

// ─── Registration Record (with metadata) ──────────────────────────────────

export interface AgentRegistrationRecord {
  id: string
  sequenceNumber: number
  certificationType: CertificationType
  status: RegistrationStatus
  rejectionReason?: string
  submittedAt?: string
  updatedAt: string
  createdAt: string
  formData: AgentRegistrationForm
}

// ─── Registration Statistics ──────────────────────────────────────────────

export interface RegistrationStats {
  total: number
  draft: number
  pending: number
  submitted: number
  underReview: number
  approved: number
  rejected: number
  resubmitted: number
}

// ─── Registration Stepper Step Type ───────────────────────────────────────

export interface RegistrationStep {
  id: string
  label: string
  completed: boolean
  active: boolean
}
