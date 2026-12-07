import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

import { getAssessmentCentersDb } from '@project/Mocks/AajiAdmin/assessmentCentersDb'
import {
  type AssessorRecord,
  getAssessorsDb,
} from '@project/Mocks/AajiAdmin/assessorsDb'
import {
  type CertificationSchemeRecord,
  getCertificationSchemesDb,
} from '@project/Mocks/AajiAdmin/certificationSchemesDb'
import { getCompaniesDb } from '@project/Mocks/AajiAdmin/companiesDb'
import { getCompetencyLevelsDb } from '@project/Mocks/AajiAdmin/competencyLevelsDb'
import { getEmailTemplatesDb } from '@project/Mocks/AajiAdmin/emailTemplatesDb'
import { getLookupValuesDb } from '@project/Mocks/AajiAdmin/lookupValuesDb'
import {
  mockDelay,
  mockError,
  runListQuery,
} from '@project/Mocks/AajiAdmin/mockEngine'
import { getNotificationTemplatesDb } from '@project/Mocks/AajiAdmin/notificationTemplatesDb'
import { getPermissionsDb } from '@project/Mocks/AajiAdmin/permissionsDb'
import { getRolesDb } from '@project/Mocks/AajiAdmin/rolesDb'
import type { ListResponse } from '@project/Types/Features/admin'
import {
  ASSESSMENT_CENTER_STATUSES,
  type AssessmentCenter,
  type AssessmentCentersQueryArgs,
  type AssessmentCenterValues,
  type Assessor,
  type AssessorsQueryArgs,
  type AssessorValues,
  CERTIFICATION_SCHEME_STATUSES,
  type CertificationScheme,
  type CertificationSchemesQueryArgs,
  type CertificationSchemeValues,
  type CompaniesQueryArgs,
  type Company,
  COMPANY_STATUSES,
  type CompanyValues,
  COMPETENCY_LEVEL_STATUSES,
  type CompetencyLevel,
  type CompetencyLevelsQueryArgs,
  type CompetencyLevelValues,
  type EmailTemplate,
  type EmailTemplatesQueryArgs,
  type EmailTemplateValues,
  LOOKUP_TYPES,
  LOOKUP_VALUE_STATUSES,
  type LookupValue,
  type LookupValuesQueryArgs,
  type LookupValueValues,
  NOTIFICATION_CHANNELS,
  type NotificationTemplate,
  type NotificationTemplatesQueryArgs,
  type NotificationTemplateValues,
  type Permission,
  type PermissionsQueryArgs,
  type PermissionValues,
  type Role,
  type RolesQueryArgs,
  type UpdateAssessmentCenterArgs,
  type UpdateAssessorArgs,
  type UpdateCertificationSchemeArgs,
  type UpdateCompanyArgs,
  type UpdateCompetencyLevelArgs,
  type UpdateEmailTemplateArgs,
  type UpdateLookupValueArgs,
  type UpdateNotificationTemplateArgs,
  type UpdatePermissionArgs,
} from '@project/Types/Features/masterData'
import { isHtmlBlank, sanitizeHtml } from '@project/Utils/htmlUtils'

// ─── Tags ─────────────────────────────────────────────────────────────────────

export type MasterDataApiTagType =
  | 'AssessmentCenter'
  | 'Assessor'
  | 'CertificationScheme'
  | 'Company'
  | 'CompetencyLevel'
  | 'EmailTemplate'
  | 'LookupValue'
  | 'NotificationTemplate'
  | 'Permission'
  | 'Role'

// ─── Replacement plan ─────────────────────────────────────────────────────────
//
// Every endpoint below uses `queryFn` over static JSON. When the real API is
// ready, change ONE endpoint at a time from `queryFn` to:
//
//   query: (args) => ({ url: '/admin/master/companies', params: args })
//
// and point `baseQuery` at the platform API with the bearer token.
// Components, hooks, tags and response shapes stay the same.

const baseQuery = fetchBaseQuery({ baseUrl: '' })

const isBlank = (value: string): boolean => value.trim() === ''

const isValidCompany = (values: CompanyValues): boolean =>
  !isBlank(values.name) &&
  !isBlank(values.address) &&
  !isBlank(values.city) &&
  COMPANY_STATUSES.includes(values.status)

const cleanCompany = (values: CompanyValues): CompanyValues => ({
  name: values.name.trim(),
  address: values.address.trim(),
  city: values.city.trim(),
  status: values.status,
})

const isValidAssessmentCenter = (values: AssessmentCenterValues): boolean =>
  !isBlank(values.name) &&
  !isBlank(values.address) &&
  !isBlank(values.city) &&
  ASSESSMENT_CENTER_STATUSES.includes(values.status)

const cleanAssessmentCenter = (
  values: AssessmentCenterValues
): AssessmentCenterValues => ({
  name: values.name.trim(),
  address: values.address.trim(),
  city: values.city.trim(),
  status: values.status,
})

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const isValidAssessor = (values: AssessorValues): boolean =>
  !isBlank(values.name) &&
  EMAIL_PATTERN.test(values.email.trim()) &&
  !isBlank(values.phone) &&
  getCompaniesDb().some((company) => company.id === values.companyId)

const cleanAssessor = (values: AssessorValues): AssessorValues => ({
  name: values.name.trim(),
  email: values.email.trim(),
  phone: values.phone.trim(),
  companyId: values.companyId,
})

/** Adds the company name, which follows the Companies master. */
const withCompanyName = (row: AssessorRecord): Assessor => ({
  ...row,
  companyName:
    getCompaniesDb().find((company) => company.id === row.companyId)?.name ??
    '',
})

const isValidCompetencyLevel = (values: CompetencyLevelValues): boolean =>
  !isBlank(values.name) && COMPETENCY_LEVEL_STATUSES.includes(values.status)

const cleanCompetencyLevel = (
  values: CompetencyLevelValues
): CompetencyLevelValues => ({
  name: values.name.trim(),
  description: values.description.trim(),
  status: values.status,
})

const isValidCertificationScheme = (
  values: CertificationSchemeValues
): boolean =>
  !isBlank(values.name) &&
  getCompetencyLevelsDb().some(
    (level) => level.id === values.competencyLevelId
  ) &&
  CERTIFICATION_SCHEME_STATUSES.includes(values.status)

const cleanCertificationScheme = (
  values: CertificationSchemeValues
): CertificationSchemeValues => ({
  name: values.name.trim(),
  competencyLevelId: values.competencyLevelId,
  status: values.status,
})

const isValidPermission = (values: PermissionValues): boolean =>
  !isBlank(values.code) && !isBlank(values.name) && !isBlank(values.module)

const cleanPermission = (values: PermissionValues): PermissionValues => ({
  code: values.code.trim(),
  name: values.name.trim(),
  module: values.module.trim(),
})

const isValidLookupValue = (values: LookupValueValues): boolean =>
  LOOKUP_TYPES.includes(values.type) &&
  !isBlank(values.label) &&
  LOOKUP_VALUE_STATUSES.includes(values.status)

const cleanLookupValue = (values: LookupValueValues): LookupValueValues => ({
  type: values.type,
  label: values.label.trim(),
  status: values.status,
})

const isValidNotificationTemplate = (
  values: NotificationTemplateValues
): boolean =>
  !isBlank(values.code) &&
  !isBlank(values.name) &&
  !isBlank(values.body) &&
  NOTIFICATION_CHANNELS.includes(values.channel)

const cleanNotificationTemplate = (
  values: NotificationTemplateValues
): NotificationTemplateValues => ({
  code: values.code.trim(),
  name: values.name.trim(),
  channel: values.channel,
  body: values.body.trim(),
})

const isValidEmailTemplate = (values: EmailTemplateValues): boolean =>
  !isBlank(values.code) &&
  !isBlank(values.name) &&
  !isBlank(values.subject) &&
  !isHtmlBlank(sanitizeHtml(values.body))

/** The body is sanitized on save, as the real API must do too. */
const cleanEmailTemplate = (
  values: EmailTemplateValues
): EmailTemplateValues => ({
  code: values.code.trim(),
  name: values.name.trim(),
  subject: values.subject.trim(),
  body: sanitizeHtml(values.body),
})

/** Adds the level name, which follows the Competency Levels master. */
const withLevelName = (
  row: CertificationSchemeRecord
): CertificationScheme => ({
  ...row,
  competencyLevelName:
    getCompetencyLevelsDb().find((level) => level.id === row.competencyLevelId)
      ?.name ?? '',
})

const masterDataApi = createApi({
  reducerPath: 'masterDataApi',
  baseQuery,
  tagTypes: [
    'Company',
    'AssessmentCenter',
    'Assessor',
    'CompetencyLevel',
    'CertificationScheme',
    'Role',
    'Permission',
    'LookupValue',
    'NotificationTemplate',
    'EmailTemplate',
  ] satisfies MasterDataApiTagType[],
  keepUnusedDataFor: 60,

  endpoints: (builder) => ({
    // ── Companies ────────────────────────────────────────────────────────────

    getCompanies: builder.query<ListResponse<Company>, CompaniesQueryArgs>({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getCompaniesDb(), args, {
          searchFields: (row) => [row.name, row.address, row.city],
          sorters: {
            name: (row) => row.name,
            address: (row) => row.address,
            city: (row) => row.city,
            status: (row) => row.status,
          },
          predicate: (row) =>
            (!args.status || row.status === args.status) &&
            (!args.city || row.city === args.city),
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'Company', id: 'LIST' }],
    }),

    getCompany: builder.query<Company, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getCompaniesDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(row) }
          : mockError(404, 'companyNotFound', 'Company not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'Company', id }],
    }),

    createCompany: builder.mutation<Company, CompanyValues>({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidCompany(values)) {
          return mockError(
            400,
            'companyRequiredMissing',
            'Required fields are missing.'
          )
        }
        const company: Company = {
          ...cleanCompany(values),
          id: `cmp-${String(Date.now())}`,
        }
        getCompaniesDb().unshift(company)
        return { data: structuredClone(company) }
      },
      invalidatesTags: [{ type: 'Company', id: 'LIST' }],
    }),

    updateCompany: builder.mutation<Company, UpdateCompanyArgs>({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const company = getCompaniesDb().find((item) => item.id === id)
        if (!company) {
          return mockError(404, 'companyNotFound', 'Company not found.')
        }
        if (!isValidCompany(values)) {
          return mockError(
            400,
            'companyRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(company, cleanCompany(values))
        return { data: structuredClone(company) }
      },
      // Assessors show the company name, so their cache is refreshed too.
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Company', id: 'LIST' },
        { type: 'Company', id },
        { type: 'Assessor', id: 'LIST' },
      ],
    }),

    // ── Assessment centers ────────────────────────────────────────────────────────────

    getAssessmentCenters: builder.query<
      ListResponse<AssessmentCenter>,
      AssessmentCentersQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getAssessmentCentersDb(), args, {
          searchFields: (row) => [row.name, row.address, row.city],
          sorters: {
            name: (row) => row.name,
            address: (row) => row.address,
            city: (row) => row.city,
            status: (row) => row.status,
          },
          predicate: (row) =>
            (!args.status || row.status === args.status) &&
            (!args.city || row.city === args.city),
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'AssessmentCenter', id: 'LIST' }],
    }),

    getAssessmentCenter: builder.query<AssessmentCenter, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getAssessmentCentersDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(row) }
          : mockError(
              404,
              'assessmentCenterNotFound',
              'Assessment center not found.'
            )
      },
      providesTags: (_result, _error, id) => [{ type: 'AssessmentCenter', id }],
    }),

    createAssessmentCenter: builder.mutation<
      AssessmentCenter,
      AssessmentCenterValues
    >({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidAssessmentCenter(values)) {
          return mockError(
            400,
            'assessmentCenterRequiredMissing',
            'Required fields are missing.'
          )
        }
        const assessmentCenter: AssessmentCenter = {
          ...cleanAssessmentCenter(values),
          id: `ctr-${String(Date.now())}`,
        }
        getAssessmentCentersDb().unshift(assessmentCenter)
        return { data: structuredClone(assessmentCenter) }
      },
      invalidatesTags: [{ type: 'AssessmentCenter', id: 'LIST' }],
    }),

    updateAssessmentCenter: builder.mutation<
      AssessmentCenter,
      UpdateAssessmentCenterArgs
    >({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const assessmentCenter = getAssessmentCentersDb().find(
          (item) => item.id === id
        )
        if (!assessmentCenter) {
          return mockError(
            404,
            'assessmentCenterNotFound',
            'Assessment center not found.'
          )
        }
        if (!isValidAssessmentCenter(values)) {
          return mockError(
            400,
            'assessmentCenterRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(assessmentCenter, cleanAssessmentCenter(values))
        return { data: structuredClone(assessmentCenter) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'AssessmentCenter', id: 'LIST' },
        { type: 'AssessmentCenter', id },
      ],
    }),

    // ── Assessors ────────────────────────────────────────────────────────────

    getAssessors: builder.query<ListResponse<Assessor>, AssessorsQueryArgs>({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getAssessorsDb().map(withCompanyName), args, {
          searchFields: (row) => [
            row.name,
            row.email,
            row.phone,
            row.companyName,
          ],
          sorters: {
            name: (row) => row.name,
            email: (row) => row.email,
            phone: (row) => row.phone,
            companyName: (row) => row.companyName,
          },
          predicate: (row) =>
            !args.companyId || row.companyId === args.companyId,
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'Assessor', id: 'LIST' }],
    }),

    getAssessor: builder.query<Assessor, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getAssessorsDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(withCompanyName(row)) }
          : mockError(404, 'assessorNotFound', 'Assessor not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'Assessor', id }],
    }),

    createAssessor: builder.mutation<Assessor, AssessorValues>({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidAssessor(values)) {
          return mockError(
            400,
            'assessorRequiredMissing',
            'Required fields are missing.'
          )
        }
        const assessor: AssessorRecord = {
          ...cleanAssessor(values),
          id: `asr-${String(Date.now())}`,
        }
        getAssessorsDb().unshift(assessor)
        return { data: structuredClone(withCompanyName(assessor)) }
      },
      invalidatesTags: [{ type: 'Assessor', id: 'LIST' }],
    }),

    updateAssessor: builder.mutation<Assessor, UpdateAssessorArgs>({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const assessor = getAssessorsDb().find((item) => item.id === id)
        if (!assessor) {
          return mockError(404, 'assessorNotFound', 'Assessor not found.')
        }
        if (!isValidAssessor(values)) {
          return mockError(
            400,
            'assessorRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(assessor, cleanAssessor(values))
        return { data: structuredClone(withCompanyName(assessor)) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Assessor', id: 'LIST' },
        { type: 'Assessor', id },
      ],
    }),

    // ── Competency Levels ────────────────────────────────────────────────────

    getCompetencyLevels: builder.query<
      ListResponse<CompetencyLevel>,
      CompetencyLevelsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getCompetencyLevelsDb(), args, {
          searchFields: (row) => [row.name, row.description],
          sorters: {
            name: (row) => row.name,
            description: (row) => row.description,
            status: (row) => row.status,
          },
          predicate: (row) => !args.status || row.status === args.status,
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'CompetencyLevel', id: 'LIST' }],
    }),

    getCompetencyLevel: builder.query<CompetencyLevel, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getCompetencyLevelsDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(row) }
          : mockError(
              404,
              'competencyLevelNotFound',
              'Competency level not found.'
            )
      },
      providesTags: (_result, _error, id) => [{ type: 'CompetencyLevel', id }],
    }),

    createCompetencyLevel: builder.mutation<
      CompetencyLevel,
      CompetencyLevelValues
    >({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidCompetencyLevel(values)) {
          return mockError(
            400,
            'competencyLevelRequiredMissing',
            'Required fields are missing.'
          )
        }
        const competencyLevel: CompetencyLevel = {
          ...cleanCompetencyLevel(values),
          id: `lvl-${String(Date.now())}`,
        }
        getCompetencyLevelsDb().unshift(competencyLevel)
        return { data: structuredClone(competencyLevel) }
      },
      invalidatesTags: [{ type: 'CompetencyLevel', id: 'LIST' }],
    }),

    updateCompetencyLevel: builder.mutation<
      CompetencyLevel,
      UpdateCompetencyLevelArgs
    >({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const competencyLevel = getCompetencyLevelsDb().find(
          (item) => item.id === id
        )
        if (!competencyLevel) {
          return mockError(
            404,
            'competencyLevelNotFound',
            'Competency level not found.'
          )
        }
        if (!isValidCompetencyLevel(values)) {
          return mockError(
            400,
            'competencyLevelRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(competencyLevel, cleanCompetencyLevel(values))
        return { data: structuredClone(competencyLevel) }
      },
      // Schemes show the level name, so their cache is refreshed too.
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'CompetencyLevel', id: 'LIST' },
        { type: 'CompetencyLevel', id },
        { type: 'CertificationScheme', id: 'LIST' },
      ],
    }),

    // ── Certification Schemes ────────────────────────────────────────────────

    getCertificationSchemes: builder.query<
      ListResponse<CertificationScheme>,
      CertificationSchemesQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(
          getCertificationSchemesDb().map(withLevelName),
          args,
          {
            searchFields: (row) => [row.name, row.competencyLevelName],
            sorters: {
              name: (row) => row.name,
              competencyLevelName: (row) => row.competencyLevelName,
              status: (row) => row.status,
            },
            predicate: (row) =>
              (!args.status || row.status === args.status) &&
              (!args.competencyLevelId ||
                row.competencyLevelId === args.competencyLevelId),
          }
        )
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'CertificationScheme', id: 'LIST' }],
    }),

    getCertificationScheme: builder.query<CertificationScheme, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getCertificationSchemesDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(withLevelName(row)) }
          : mockError(
              404,
              'certificationSchemeNotFound',
              'Certification scheme not found.'
            )
      },
      providesTags: (_result, _error, id) => [
        { type: 'CertificationScheme', id },
      ],
    }),

    createCertificationScheme: builder.mutation<
      CertificationScheme,
      CertificationSchemeValues
    >({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidCertificationScheme(values)) {
          return mockError(
            400,
            'certificationSchemeRequiredMissing',
            'Required fields are missing.'
          )
        }
        const certificationScheme: CertificationSchemeRecord = {
          ...cleanCertificationScheme(values),
          id: `sch-${String(Date.now())}`,
        }
        getCertificationSchemesDb().unshift(certificationScheme)
        return { data: structuredClone(withLevelName(certificationScheme)) }
      },
      invalidatesTags: [{ type: 'CertificationScheme', id: 'LIST' }],
    }),

    updateCertificationScheme: builder.mutation<
      CertificationScheme,
      UpdateCertificationSchemeArgs
    >({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const certificationScheme = getCertificationSchemesDb().find(
          (item) => item.id === id
        )
        if (!certificationScheme) {
          return mockError(
            404,
            'certificationSchemeNotFound',
            'Certification scheme not found.'
          )
        }
        if (!isValidCertificationScheme(values)) {
          return mockError(
            400,
            'certificationSchemeRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(certificationScheme, cleanCertificationScheme(values))
        return { data: structuredClone(withLevelName(certificationScheme)) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'CertificationScheme', id: 'LIST' },
        { type: 'CertificationScheme', id },
      ],
    }),

    // ── Roles (read-only) ────────────────────────────────────────────────────

    getMasterRoles: builder.query<ListResponse<Role>, RolesQueryArgs>({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getRolesDb(), args, {
          searchFields: (row) => [row.code],
          sorters: { code: (row) => row.code },
          predicate: () => true,
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'Role', id: 'LIST' }],
    }),

    // ── Permissions ──────────────────────────────────────────────────────────

    getMasterPermissions: builder.query<
      ListResponse<Permission>,
      PermissionsQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getPermissionsDb(), args, {
          searchFields: (row) => [row.code, row.name, row.module],
          sorters: {
            code: (row) => row.code,
            name: (row) => row.name,
            module: (row) => row.module,
          },
          predicate: (row) => !args.module || row.module === args.module,
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'Permission', id: 'LIST' }],
    }),

    /** Distinct modules, for the list filter. */
    // eslint-disable-next-line @typescript-eslint/no-invalid-void-type -- RTK Query uses void for "no argument"
    getPermissionModules: builder.query<string[], void>({
      queryFn: async () => {
        await mockDelay()
        const modules = new Set(getPermissionsDb().map((row) => row.module))
        return { data: [...modules].sort((a, b) => a.localeCompare(b)) }
      },
      providesTags: [{ type: 'Permission', id: 'LIST' }],
    }),

    getPermission: builder.query<Permission, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getPermissionsDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(row) }
          : mockError(404, 'permissionNotFound', 'Permission not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'Permission', id }],
    }),

    createPermission: builder.mutation<Permission, PermissionValues>({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidPermission(values)) {
          return mockError(
            400,
            'permissionRequiredMissing',
            'Required fields are missing.'
          )
        }
        const permission: Permission = {
          ...cleanPermission(values),
          id: `prm-${String(Date.now())}`,
        }
        getPermissionsDb().unshift(permission)
        return { data: structuredClone(permission) }
      },
      invalidatesTags: [{ type: 'Permission', id: 'LIST' }],
    }),

    updatePermission: builder.mutation<Permission, UpdatePermissionArgs>({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const permission = getPermissionsDb().find((item) => item.id === id)
        if (!permission) {
          return mockError(404, 'permissionNotFound', 'Permission not found.')
        }
        if (!isValidPermission(values)) {
          return mockError(
            400,
            'permissionRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(permission, cleanPermission(values))
        return { data: structuredClone(permission) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Permission', id: 'LIST' },
        { type: 'Permission', id },
      ],
    }),
    // ── Lookup Values ────────────────────────────────────────────────────────

    getLookupValues: builder.query<
      ListResponse<LookupValue>,
      LookupValuesQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getLookupValuesDb(), args, {
          searchFields: (row) => [row.label],
          sorters: {
            type: (row) => row.type,
            label: (row) => row.label,
            status: (row) => row.status,
          },
          predicate: (row) =>
            (!args.type || row.type === args.type) &&
            (!args.status || row.status === args.status),
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'LookupValue', id: 'LIST' }],
    }),

    getLookupValue: builder.query<LookupValue, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getLookupValuesDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(row) }
          : mockError(404, 'lookupValueNotFound', 'Lookup value not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'LookupValue', id }],
    }),

    createLookupValue: builder.mutation<LookupValue, LookupValueValues>({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidLookupValue(values)) {
          return mockError(
            400,
            'lookupValueRequiredMissing',
            'Required fields are missing.'
          )
        }
        const lookupValue: LookupValue = {
          ...cleanLookupValue(values),
          id: `lkp-${String(Date.now())}`,
        }
        getLookupValuesDb().unshift(lookupValue)
        return { data: structuredClone(lookupValue) }
      },
      invalidatesTags: [{ type: 'LookupValue', id: 'LIST' }],
    }),

    updateLookupValue: builder.mutation<LookupValue, UpdateLookupValueArgs>({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const lookupValue = getLookupValuesDb().find((item) => item.id === id)
        if (!lookupValue) {
          return mockError(
            404,
            'lookupValueNotFound',
            'Lookup value not found.'
          )
        }
        if (!isValidLookupValue(values)) {
          return mockError(
            400,
            'lookupValueRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(lookupValue, cleanLookupValue(values))
        return { data: structuredClone(lookupValue) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'LookupValue', id: 'LIST' },
        { type: 'LookupValue', id },
      ],
    }),

    // ── Notification Templates ───────────────────────────────────────────────

    getNotificationTemplates: builder.query<
      ListResponse<NotificationTemplate>,
      NotificationTemplatesQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getNotificationTemplatesDb(), args, {
          searchFields: (row) => [row.code, row.name, row.body],
          sorters: {
            code: (row) => row.code,
            name: (row) => row.name,
            channel: (row) => row.channel,
          },
          predicate: (row) => !args.channel || row.channel === args.channel,
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'NotificationTemplate', id: 'LIST' }],
    }),

    getNotificationTemplate: builder.query<NotificationTemplate, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getNotificationTemplatesDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(row) }
          : mockError(
              404,
              'notificationTemplateNotFound',
              'Notification template not found.'
            )
      },
      providesTags: (_result, _error, id) => [
        { type: 'NotificationTemplate', id },
      ],
    }),

    createNotificationTemplate: builder.mutation<
      NotificationTemplate,
      NotificationTemplateValues
    >({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidNotificationTemplate(values)) {
          return mockError(
            400,
            'notificationTemplateRequiredMissing',
            'Required fields are missing.'
          )
        }
        const template: NotificationTemplate = {
          ...cleanNotificationTemplate(values),
          id: `ntf-${String(Date.now())}`,
        }
        getNotificationTemplatesDb().unshift(template)
        return { data: structuredClone(template) }
      },
      invalidatesTags: [{ type: 'NotificationTemplate', id: 'LIST' }],
    }),

    updateNotificationTemplate: builder.mutation<
      NotificationTemplate,
      UpdateNotificationTemplateArgs
    >({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const template = getNotificationTemplatesDb().find(
          (item) => item.id === id
        )
        if (!template) {
          return mockError(
            404,
            'notificationTemplateNotFound',
            'Notification template not found.'
          )
        }
        if (!isValidNotificationTemplate(values)) {
          return mockError(
            400,
            'notificationTemplateRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(template, cleanNotificationTemplate(values))
        return { data: structuredClone(template) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'NotificationTemplate', id: 'LIST' },
        { type: 'NotificationTemplate', id },
      ],
    }),

    // ── Email Templates ──────────────────────────────────────────────────────

    getEmailTemplates: builder.query<
      ListResponse<EmailTemplate>,
      EmailTemplatesQueryArgs
    >({
      queryFn: async (args) => {
        await mockDelay()
        const data = runListQuery(getEmailTemplatesDb(), args, {
          searchFields: (row) => [row.code, row.name, row.subject],
          sorters: {
            code: (row) => row.code,
            name: (row) => row.name,
            subject: (row) => row.subject,
          },
          predicate: () => true,
        })
        return { data: structuredClone(data) }
      },
      providesTags: [{ type: 'EmailTemplate', id: 'LIST' }],
    }),

    getEmailTemplate: builder.query<EmailTemplate, string>({
      queryFn: async (id) => {
        await mockDelay()
        const row = getEmailTemplatesDb().find((item) => item.id === id)
        return row
          ? { data: structuredClone(row) }
          : mockError(404, 'emailTemplateNotFound', 'Email template not found.')
      },
      providesTags: (_result, _error, id) => [{ type: 'EmailTemplate', id }],
    }),

    createEmailTemplate: builder.mutation<EmailTemplate, EmailTemplateValues>({
      queryFn: async (values) => {
        await mockDelay()
        if (!isValidEmailTemplate(values)) {
          return mockError(
            400,
            'emailTemplateRequiredMissing',
            'Required fields are missing.'
          )
        }
        const template: EmailTemplate = {
          ...cleanEmailTemplate(values),
          id: `eml-${String(Date.now())}`,
        }
        getEmailTemplatesDb().unshift(template)
        return { data: structuredClone(template) }
      },
      invalidatesTags: [{ type: 'EmailTemplate', id: 'LIST' }],
    }),

    updateEmailTemplate: builder.mutation<
      EmailTemplate,
      UpdateEmailTemplateArgs
    >({
      queryFn: async ({ id, values }) => {
        await mockDelay()
        const template = getEmailTemplatesDb().find((item) => item.id === id)
        if (!template) {
          return mockError(
            404,
            'emailTemplateNotFound',
            'Email template not found.'
          )
        }
        if (!isValidEmailTemplate(values)) {
          return mockError(
            400,
            'emailTemplateRequiredMissing',
            'Required fields are missing.'
          )
        }
        Object.assign(template, cleanEmailTemplate(values))
        return { data: structuredClone(template) }
      },
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'EmailTemplate', id: 'LIST' },
        { type: 'EmailTemplate', id },
      ],
    }),
  }),
})

export const {
  useGetCompaniesQuery,
  useGetCompanyQuery,
  useCreateCompanyMutation,
  useUpdateCompanyMutation,
  useGetAssessmentCentersQuery,
  useGetAssessmentCenterQuery,
  useCreateAssessmentCenterMutation,
  useUpdateAssessmentCenterMutation,
  useGetAssessorsQuery,
  useGetAssessorQuery,
  useCreateAssessorMutation,
  useUpdateAssessorMutation,
  useGetCompetencyLevelsQuery,
  useGetCompetencyLevelQuery,
  useCreateCompetencyLevelMutation,
  useUpdateCompetencyLevelMutation,
  useGetCertificationSchemesQuery,
  useGetCertificationSchemeQuery,
  useCreateCertificationSchemeMutation,
  useUpdateCertificationSchemeMutation,
  useGetMasterRolesQuery,
  useGetMasterPermissionsQuery,
  useGetPermissionModulesQuery,
  useGetPermissionQuery,
  useCreatePermissionMutation,
  useUpdatePermissionMutation,
  useGetLookupValuesQuery,
  useGetLookupValueQuery,
  useCreateLookupValueMutation,
  useUpdateLookupValueMutation,
  useGetNotificationTemplatesQuery,
  useGetNotificationTemplateQuery,
  useCreateNotificationTemplateMutation,
  useUpdateNotificationTemplateMutation,
  useGetEmailTemplatesQuery,
  useGetEmailTemplateQuery,
  useCreateEmailTemplateMutation,
  useUpdateEmailTemplateMutation,
} = masterDataApi

export default masterDataApi
