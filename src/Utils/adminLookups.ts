/**
 * Code-to-label maps for coded fields.
 * Values are i18n keys (see `admin.lookups.*` in the locale files), except
 * scheme codes which are shown as-is. Translate with `labelOf` / `toOptions`.
 * Later these come from Lookup Values master data (Module 18).
 */
import type {
  AdminApprovalStatus,
  ApprovalHistoryAction,
  Classification,
  EducationLevel,
  EligibilityHistoryAction,
  EligibilityStatus,
  FormTrack,
  Gender,
  MaritalStatus,
  PicApprovalStatus,
  Position,
  ProductType,
  Religion,
  Scheme,
  VerificationStatus,
} from '@project/Types/Features/admin'

export interface SelectOption {
  value: string
  label: string
}

export const GENDER_LABELS: Record<Gender, string> = {
  M: 'admin.lookups.gender.M',
  F: 'admin.lookups.gender.F',
}

export const MARITAL_STATUS_LABELS: Record<MaritalStatus, string> = {
  S: 'admin.lookups.maritalStatus.S',
  M: 'admin.lookups.maritalStatus.M',
}

export const RELIGION_LABELS: Record<Religion, string> = {
  ISLAM: 'admin.lookups.religion.ISLAM',
  PROTESTANT: 'admin.lookups.religion.PROTESTANT',
  CATHOLIC: 'admin.lookups.religion.CATHOLIC',
  HINDU: 'admin.lookups.religion.HINDU',
  BUDDHIST: 'admin.lookups.religion.BUDDHIST',
  OTHER: 'admin.lookups.religion.OTHER',
}

export const EDUCATION_LABELS: Record<EducationLevel, string> = {
  SD: 'admin.lookups.education.SD',
  SLTP: 'admin.lookups.education.SLTP',
  SLTA: 'admin.lookups.education.SLTA',
  D1: 'admin.lookups.education.D1',
  D2: 'admin.lookups.education.D2',
  D3: 'admin.lookups.education.D3',
  D4: 'admin.lookups.education.D4',
  S1: 'admin.lookups.education.S1',
  S2: 'admin.lookups.education.S2',
  S3: 'admin.lookups.education.S3',
}

export const POSITION_LABELS: Record<Position, string> = {
  T1: 'admin.lookups.position.T1',
  T2: 'admin.lookups.position.T2',
  M1: 'admin.lookups.position.M1',
  M2: 'admin.lookups.position.M2',
}

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  T: 'admin.lookups.productType.T',
  U: 'admin.lookups.productType.U',
  L: 'admin.lookups.productType.L',
  B: 'admin.lookups.productType.B',
}

export const CLASSIFICATION_LABELS: Record<Classification, string> = {
  NEW_AGENT: 'admin.lookups.classification.NEW_AGENT',
  EXISTING_AGENT: 'admin.lookups.classification.EXISTING_AGENT',
}

export const FORM_TRACK_LABELS: Record<FormTrack, string> = {
  CL: 'admin.lookups.formTrack.CL',
  PORTFOLIO: 'admin.lookups.formTrack.PORTFOLIO',
}

export const SCHEME_LABELS: Record<Scheme, string> = {
  JK3: 'JK3',
  JK4: 'JK4',
}

export const PIC_APPROVAL_LABELS: Record<PicApprovalStatus, string> = {
  PENDING: 'admin.status.PENDING',
  APPROVED: 'admin.status.APPROVED',
  REJECTED: 'admin.status.REJECTED',
  RETURNED: 'admin.status.RETURNED',
}

export const ADMIN_APPROVAL_LABELS: Record<AdminApprovalStatus, string> = {
  PENDING: 'admin.status.PENDING',
  APPROVED: 'admin.status.APPROVED',
  REJECTED: 'admin.status.REJECTED',
  RETURNED: 'admin.status.RETURNED',
}

/** Company list for filters. Replaced by the Companies master data endpoint. */
export const COMPANY_OPTIONS: SelectOption[] = [
  { value: 'cmp-001', label: 'PT Asuransi Nusantara Sejahtera' },
  { value: 'cmp-002', label: 'PT Mitra Jiwa Utama' },
  { value: 'cmp-003', label: 'PT Garuda Lestari Life' },
  { value: 'cmp-004', label: 'PT Bumi Cendana Jiwa' },
  { value: 'cmp-005', label: 'PT Samudra Prima Life' },
]

/** City list for filters. Replaced by the Lookup Values master data endpoint. */
export const CITY_OPTIONS: SelectOption[] = [
  'Jakarta Selatan',
  'Bandung',
  'Surabaya',
  'Medan',
  'Semarang',
  'Makassar',
  'Denpasar',
  'Yogyakarta',
  'Palembang',
  'Balikpapan',
].map((city) => ({ value: city, label: city }))

/** Translation function, as returned by `useAppTranslation`. */
export type Translate = (
  key: string,
  options?: Record<string, unknown>
) => string

/** Converts a label-key map into select options, translated for the active language. */
export const toOptions = (
  t: Translate,
  labels: Record<string, string>
): SelectOption[] =>
  Object.entries(labels).map(([value, key]) => ({
    value,
    label: key.startsWith('admin.') ? t(key) : key,
  }))

/** Translates a code through its label-key map, falling back to the raw code. */
export const labelOf = (
  t: Translate,
  labels: Record<string, string>,
  code: string
): string => {
  const key = labels[code]
  if (!key) return code
  return key.startsWith('admin.') ? t(key) : key
}

export const HISTORY_ACTION_LABELS: Record<ApprovalHistoryAction, string> = {
  SUBMITTED: 'admin.lookups.historyAction.SUBMITTED',
  PIC_APPROVED: 'admin.lookups.historyAction.PIC_APPROVED',
  PIC_REJECTED: 'admin.lookups.historyAction.PIC_REJECTED',
  PIC_RETURNED: 'admin.lookups.historyAction.PIC_RETURNED',
  ADMIN_APPROVED: 'admin.lookups.historyAction.ADMIN_APPROVED',
  ADMIN_REJECTED: 'admin.lookups.historyAction.ADMIN_REJECTED',
  ADMIN_RETURNED: 'admin.lookups.historyAction.ADMIN_RETURNED',
}

export const ELIGIBILITY_STATUS_LABELS: Record<EligibilityStatus, string> = {
  PENDING: 'admin.status.PENDING',
  ELIGIBLE: 'admin.status.ELIGIBLE',
  REJECTED: 'admin.status.REJECTED',
  ON_HOLD: 'admin.status.ON_HOLD',
}

/** [Prototype placeholder] Financial verification status, marked by AAJI Finance. */
export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  PENDING: 'admin.status.PENDING',
  VERIFIED: 'admin.status.VERIFIED',
  REJECTED: 'admin.status.REJECTED',
}

export const ELIGIBILITY_HISTORY_ACTION_LABELS: Record<
  EligibilityHistoryAction,
  string
> = {
  ELIGIBILITY_CONFIRMED:
    'admin.lookups.eligibilityHistoryAction.ELIGIBILITY_CONFIRMED',
  ELIGIBILITY_HELD: 'admin.lookups.eligibilityHistoryAction.ELIGIBILITY_HELD',
  ELIGIBILITY_REJECTED:
    'admin.lookups.eligibilityHistoryAction.ELIGIBILITY_REJECTED',
}
