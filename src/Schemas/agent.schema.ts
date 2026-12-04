import { z } from 'zod'

import validationMessages from '@project/Utils/validationMessages'

// ── Education Level Options ──────────────────────────────────────────────

export const EDUCATION_LEVELS = [
  { value: 'SD', label: 'Primary School' },
  { value: 'SLTP', label: 'Junior Secondary School' },
  { value: 'SLTA', label: 'Senior Secondary School' },
  { value: 'D1', label: 'Diploma 1' },
  { value: 'D2', label: 'Diploma 2' },
  { value: 'D3', label: 'Diploma 3' },
  { value: 'D4', label: 'Diploma 4' },
  { value: 'S1', label: "Bachelor's Degree" },
  { value: 'S2', label: "Master's Degree" },
  { value: 'S3', label: 'Doctoral Degree' },
] as const

// ── Position Options ─────────────────────────────────────────────────────

export const AGENT_POSITIONS = [
  { value: 'T1', label: 'T1 – Entry-Level Marketing Agent' },
  { value: 'T2', label: 'T2 – Career Marketing Agent' },
  { value: 'M1', label: 'M1 – Junior Marketing Manager' },
  { value: 'M2', label: 'M2 – Senior Marketing Manager' },
] as const

// ── Product Type Options ─────────────────────────────────────────────────

export const PRODUCT_TYPES = [
  { value: 'Traditional', label: 'Traditional' },
  { value: 'Unit Link', label: 'Unit Link' },
  { value: 'Limited', label: 'Limited' },
  { value: 'Bancassurance', label: 'Bancassurance' },
] as const

// ── Religion Options ─────────────────────────────────────────────────────

export const RELIGIONS = [
  { value: 'Islam', label: 'Islam' },
  { value: 'Protestant Christianity', label: 'Protestant Christianity' },
  { value: 'Catholic Christianity', label: 'Catholic Christianity' },
  { value: 'Hinduism', label: 'Hinduism' },
  { value: 'Buddhism', label: 'Buddhism' },
  { value: 'Other', label: 'Other' },
] as const

// ── Certification Type Options ───────────────────────────────────────────

export const CERTIFICATION_TYPES = [
  { value: 'CL', label: 'Competency Level (CL)' },
  { value: 'JK3', label: 'JK3' },
  { value: 'JK4', label: 'JK4' },
  { value: 'Portfolio', label: 'Portfolio' },
] as const

// ── Zod Schemas ──────────────────────────────────────────────────────────

// Section A: Personal Information (Fields 1-13)
export const personalInfoSchema = z.object({
  sequenceNumber: z.number().optional(),
  name: z.string().min(1, validationMessages.name.required),
  code: z.string().min(1, validationMessages.name.required),
  address: z.string().min(1, validationMessages.address.required),
  city: z.string().min(1, validationMessages.city.required),
  phone: z
    .string()
    .min(1, validationMessages.phoneno.required)
    .regex(/^\d+$/, validationMessages.phoneno.matches),
  idCardNumber: z
    .string()
    .min(1, validationMessages.name.required)
    .regex(/^\d+$/, 'National ID Card Number must contain digits only'),
  placeOfBirth: z.string().min(1, validationMessages.city.required),
  dateOfBirth: z.string().min(1, validationMessages.date.startDate),
  gender: z.enum(['male', 'female']),
  maritalStatus: z.enum(['single', 'married']),
  religion: z.enum([
    'Islam',
    'Protestant Christianity',
    'Catholic Christianity',
    'Hinduism',
    'Buddhism',
    'Other',
  ]),
  education: z.enum([
    'SD',
    'SLTP',
    'SLTA',
    'D1',
    'D2',
    'D3',
    'D4',
    'S1',
    'S2',
    'S3',
  ]),
})

// Section B: Employment and Company Information (Fields 14-20)
export const employmentInfoSchema = z.object({
  officeCity: z.string().min(1, validationMessages.city.required),
  position: z.enum(['T1', 'T2', 'M1', 'M2']),
  supervisorName: z.string().min(1, validationMessages.name.required),
  companyJoiningDate: z.string().min(1, validationMessages.date.startDate),
  insuranceIndustryDate: z.string().min(1, validationMessages.date.startDate),
  productType: z.enum(['Traditional', 'Unit Link', 'Limited', 'Bancassurance']),
  email: z
    .string()
    .min(1, validationMessages.email.required)
    // eslint-disable-next-line @typescript-eslint/no-deprecated
    .email(validationMessages.email.invalid),
})

// Section C: National ID Card Address Information (Fields 21-26)
export const idCardAddressSchema = z.object({
  rt: z.string().min(1, validationMessages.name.required),
  rw: z.string().min(1, validationMessages.name.required),
  district: z.string().min(1, validationMessages.name.required),
  village: z.string().min(1, validationMessages.name.required),
  city: z.string().min(1, validationMessages.city.required),
  province: z.string().min(1, validationMessages.name.required),
})

// Section D: Current Residential Address (Fields 27-33)
export const currentAddressSchema = z.object({
  sameAsIdCard: z.boolean(),
  address: z.string().optional(),
  rt: z.string().optional(),
  rw: z.string().optional(),
  district: z.string().optional(),
  village: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
})

// Main Registration Schema
export const agentRegistrationSchema = z.object({
  certificationType: z.enum(['CL', 'JK3', 'JK4', 'Portfolio']),
  personalInfo: personalInfoSchema,
  employmentInfo: employmentInfoSchema,
  idCardAddress: idCardAddressSchema,
  currentAddress: currentAddressSchema,
  companyAssociation: z.object({
    companyName: z.string().min(1, validationMessages.name.required),
    companyCode: z.string().min(1, validationMessages.name.required),
  }),
})

export type AgentRegistrationFormValues = z.infer<
  typeof agentRegistrationSchema
>

export type PersonalInfoValues = z.infer<typeof personalInfoSchema>
export type EmploymentInfoValues = z.infer<typeof employmentInfoSchema>
export type IdCardAddressValues = z.infer<typeof idCardAddressSchema>
export type CurrentAddressValues = z.infer<typeof currentAddressSchema>
