import { getAgentApprovalsDb } from '@project/Mocks/AajiAdmin/agentApprovalsDb'
import { getCertificationSchemesDb } from '@project/Mocks/AajiAdmin/certificationSchemesDb'
import { getCompetencyLevelsDb } from '@project/Mocks/AajiAdmin/competencyLevelsDb'
import { getOwnAgentRows } from '@project/Mocks/CompanyPic/companyPicAgents'
import formsJson from '@project/Mocks/CompanyPic/scheme-forms.catalog.response.json'
import type {
  AgentApprovalDetail,
  AgentApprovalListItem,
  FormTrack,
  ListResponse,
  Scheme,
} from '@project/Types/Features/admin'
import type {
  ApplicableForm,
  SchemeAssignmentDetail,
  SchemeAssignmentItem,
} from '@project/Types/Features/companyPic'

/**
 * Scheme & Form Assignment is a view over the shared Agent Approvals store:
 * scheme, form track and unique code are stored on the agent registration, so
 * the AAJI Admin sees every change. Schemes and competency levels come from the
 * Admin master data; only the BNSP forms catalog is Company PIC specific
 * (no forms master data exists yet).
 */

interface CatalogForm extends ApplicableForm {
  id: string
  schemes: Scheme[]
  formTracks: FormTrack[]
}

const catalog = (): CatalogForm[] =>
  (formsJson as unknown as ListResponse<CatalogForm>).data

const SCHEME_CODES: Scheme[] = ['JK3', 'JK4']

/**
 * Active certification schemes from the Admin master data, as scheme codes.
 * A scheme's code is the name of its competency level (JK3, JK4).
 */
export const getActiveSchemeCodes = (): Scheme[] => {
  const levels = getCompetencyLevelsDb()
  const codes = getCertificationSchemesDb()
    .filter((scheme) => scheme.status === 'ACTIVE')
    .map(
      (scheme) =>
        levels.find(
          (level) =>
            level.id === scheme.competencyLevelId && level.status === 'ACTIVE'
        )?.name
    )
  return SCHEME_CODES.filter((code) => codes.includes(code))
}

/** Competency level name for a scheme, from the Admin master data. */
export const getCompetencyLevelName = (scheme: Scheme | null): string | null =>
  scheme
    ? (getCompetencyLevelsDb().find((level) => level.name === scheme)?.name ??
      null)
    : null

export const getApplicableForms = (
  scheme: Scheme,
  formTrack: FormTrack
): ApplicableForm[] =>
  catalog()
    .filter(
      (form) =>
        form.schemes.includes(scheme) && form.formTracks.includes(formTrack)
    )
    .map(({ code, name, required }) => ({ code, name, required }))

/** The Admin has not decided yet, so the assignment can still change. */
const isEditable = (detail: AgentApprovalDetail): boolean =>
  detail.picApproval.status === 'APPROVED' &&
  (detail.adminApproval.status === 'PENDING' ||
    detail.adminApproval.status === 'RETURNED')

const statusOf = (
  detail: AgentApprovalDetail
): SchemeAssignmentItem['status'] =>
  detail.scheme && detail.uniqueCode ? 'ASSIGNED' : 'DRAFT'

/** Date the PIC approved, from the approval history. */
const approvedAtOf = (id: string): string | null =>
  getAgentApprovalsDb().history[id]?.find(
    (item) => item.action === 'PIC_APPROVED'
  )?.date ?? null

/** PIC-approved agents of the PIC's company, as assignment rows. */
export const getSchemeAssignmentItems = (): SchemeAssignmentItem[] => {
  const { details } = getAgentApprovalsDb()
  return getOwnAgentRows()
    .filter((row) => row.picApproval.status === 'APPROVED')
    .flatMap((row: AgentApprovalListItem) => {
      const detail = details[row.id]
      return detail ? [toItem(detail)] : []
    })
}

const toItem = (detail: AgentApprovalDetail): SchemeAssignmentItem => ({
  id: detail.id,
  agentCode: detail.agentCode,
  fullName: detail.fullName,
  classification: detail.classification,
  scheme: detail.scheme,
  competencyLevel: getCompetencyLevelName(detail.scheme),
  formTrack: detail.formTrack,
  uniqueCode: detail.uniqueCode,
  formCount: detail.scheme
    ? getApplicableForms(detail.scheme, detail.formTrack).length
    : 0,
  status: statusOf(detail),
  editable: isEditable(detail),
  adminApproval: { status: detail.adminApproval.status },
  approvedAt: approvedAtOf(detail.id),
})

export const toSchemeAssignmentDetail = (
  detail: AgentApprovalDetail
): SchemeAssignmentDetail => {
  const { formCount: _formCount, ...item } = toItem(detail)
  return {
    ...item,
    nik: detail.nik,
    email: detail.email,
    phoneNumber: detail.phoneNumber,
    classificationBasis: detail.classificationBasis,
    applicableForms: detail.scheme
      ? getApplicableForms(detail.scheme, detail.formTrack)
      : [],
  }
}
