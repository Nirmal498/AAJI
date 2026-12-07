import { useEffect, useState } from 'react'

import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { FormInput, FormSelect } from '@project/Components/Form'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths } from '@project/Routes/paths'
import {
  useGetSchemeAssignmentFormsQuery,
  useGetSchemeAssignmentQuery,
  useUpdateSchemeAssignmentMutation,
} from '@project/Store/Api/companyPic.api'
import { useGetCertificationSchemesQuery } from '@project/Store/Api/masterData.api'
import type { FormTrack, Scheme } from '@project/Types/Features/admin'
import type { SchemeAssignmentDetail } from '@project/Types/Features/companyPic'
import {
  CLASSIFICATION_LABELS,
  FORM_TRACK_LABELS,
  labelOf,
  toOptions,
} from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const KEY = 'companyPic.schemeAssignment'
const SCHEME_OPTIONS_PAGE_SIZE = 100
/** Same pattern the mock API enforces: letters, digits and hyphens, 5 to 30. */
const UNIQUE_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{4,29}$/

interface AssignmentValues {
  scheme: Scheme | ''
  formTrack: FormTrack
  uniqueCode: string
}

/** Codes the API can return for a field the user can fix. */
const FIELD_ERRORS = {
  uniqueCodeTaken: 'uniqueCode',
  uniqueCodeInvalid: 'uniqueCode',
  schemeInvalid: 'scheme',
} as const

/** Errors that are not about one field and are shown as a message. */
const TOAST_ERRORS = ['assignmentLocked', 'notFound']

const errorCodeOf = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null || !('data' in error)) {
    return undefined
  }
  const { data } = error
  if (typeof data !== 'object' || data === null || !('code' in data)) {
    return undefined
  }
  return typeof data.code === 'string' ? data.code : undefined
}

// ─── Applicable forms ─────────────────────────────────────────────────────────

const ApplicableForms: React.FC<{
  scheme: Scheme | ''
  formTrack: FormTrack
}> = ({ scheme, formTrack }) => {
  const { t } = useAppTranslation()
  const { data: forms, isFetching } = useGetSchemeAssignmentFormsQuery(
    { scheme: scheme || 'JK3', formTrack },
    { skip: scheme === '' }
  )

  if (scheme === '') {
    return (
      <p className="text-sm text-gray-600">{t(`${KEY}.forms.chooseScheme`)}</p>
    )
  }

  const th =
    'px-3 py-2 text-xs font-semibold tracking-wide whitespace-nowrap text-gray-600 uppercase'

  return (
    <div
      className={`overflow-x-auto ${isFetching ? 'opacity-60' : ''}`}
      aria-busy={isFetching}
    >
      <table className="w-full min-w-[480px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className={th}>{t(`${KEY}.forms.code`)}</th>
            <th className={th}>{t(`${KEY}.forms.name`)}</th>
            <th className={th}>{t(`${KEY}.forms.requirement`)}</th>
          </tr>
        </thead>
        <tbody>
          {(forms ?? []).map((form) => (
            <tr key={form.code} className="border-b border-gray-100">
              <td className="px-3 py-2 font-mono text-xs whitespace-nowrap text-gray-800">
                {form.code}
              </td>
              <td className="px-3 py-2 text-sm text-gray-800">{form.name}</td>
              <td className="px-3 py-2 text-sm text-gray-800">
                {form.required
                  ? t(`${KEY}.forms.required`)
                  : t(`${KEY}.forms.optional`)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Edit form ────────────────────────────────────────────────────────────────

const AssignmentForm: React.FC<{
  detail: SchemeAssignmentDetail
  onWatch: (values: { scheme: Scheme | ''; formTrack: FormTrack }) => void
}> = ({ detail, onWatch }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [update, { isLoading: isSaving }] = useUpdateSchemeAssignmentMutation()

  // Admin master data: only active schemes can be chosen, and the scheme the
  // agent already has stays in the list.
  const { data: schemes } = useGetCertificationSchemesQuery({
    page: 1,
    pageSize: SCHEME_OPTIONS_PAGE_SIZE,
    sort: 'name:asc',
  })
  const schemeOptions = (schemes?.data ?? [])
    .filter(
      (scheme) =>
        scheme.status === 'ACTIVE' ||
        scheme.competencyLevelName === detail.scheme
    )
    .map((scheme) => ({
      value: scheme.competencyLevelName,
      label: scheme.name,
    }))

  const {
    register,
    handleSubmit,
    setError,
    control,
    reset,
    formState: { errors },
  } = useForm<AssignmentValues>({
    defaultValues: {
      scheme: detail.scheme ?? '',
      formTrack: detail.formTrack,
      uniqueCode: detail.uniqueCode ?? '',
    },
    mode: 'onTouched',
  })

  const scheme = useWatch({ control, name: 'scheme' })
  const formTrack = useWatch({ control, name: 'formTrack' })
  useEffect(() => {
    onWatch({ scheme, formTrack })
  }, [scheme, formTrack, onWatch])

  // The competency level follows the scheme (Admin master data)
  const competencyLevel =
    schemes?.data.find((item) => item.competencyLevelName === scheme)
      ?.competencyLevelName ?? detail.competencyLevel

  const required = (field: keyof AssignmentValues) => ({
    validate: (value: string) =>
      value.trim() !== '' ||
      t(`${KEY}.validation.required`, { field: t(`${KEY}.fields.${field}`) }),
  })

  const onSubmit = async (values: AssignmentValues) => {
    if (values.scheme === '') return
    try {
      const saved = await update({
        id: detail.id,
        scheme: values.scheme,
        formTrack: values.formTrack,
        uniqueCode: values.uniqueCode,
      }).unwrap()
      reset({
        scheme: saved.scheme ?? '',
        formTrack: saved.formTrack,
        uniqueCode: saved.uniqueCode ?? '',
      })
      showSuccessToast(t(`${KEY}.saved`, { name: detail.fullName }))
    } catch (error) {
      const code = errorCodeOf(error)
      if (code && code in FIELD_ERRORS) {
        setError(FIELD_ERRORS[code as keyof typeof FIELD_ERRORS], {
          message: t(`${KEY}.errors.${code}`),
        })
        return
      }
      showErrorToast(
        code && TOAST_ERRORS.includes(code)
          ? t(`${KEY}.errors.${code}`)
          : getErrorMessage(t, error, `${KEY}.errors.save`)
      )
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event)
      }}
    >
      <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
        <FormSelect
          label={`${t(`${KEY}.fields.scheme`)} *`}
          registration={register('scheme', required('scheme'))}
          error={errors.scheme}
          options={schemeOptions}
          placeholder={t(`${KEY}.selectPlaceholder`)}
          fullWidth
        />
        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            {t(`${KEY}.fields.competencyLevel`)}
          </label>
          <p
            className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-2 text-gray-700"
            aria-live="polite"
          >
            {competencyLevel ?? '–'}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {t(`${KEY}.hints.competencyLevel`)}
          </p>
        </div>
        <FormSelect
          label={`${t(`${KEY}.fields.formTrack`)} *`}
          registration={register('formTrack', required('formTrack'))}
          error={errors.formTrack}
          helperText={t(`${KEY}.hints.formTrack`)}
          options={toOptions(t, FORM_TRACK_LABELS).map((option) => ({
            value: option.value,
            label: option.label,
          }))}
          fullWidth
        />
        <FormInput
          label={`${t(`${KEY}.fields.uniqueCode`)} *`}
          registration={register('uniqueCode', {
            validate: (value: string) =>
              value.trim() === ''
                ? t(`${KEY}.validation.required`, {
                    field: t(`${KEY}.fields.uniqueCode`),
                  })
                : UNIQUE_CODE_PATTERN.test(value.trim()) ||
                  t(`${KEY}.validation.uniqueCodeFormat`),
          })}
          error={errors.uniqueCode}
          helperText={t(`${KEY}.hints.uniqueCode`)}
          placeholder={t(`${KEY}.placeholders.uniqueCode`)}
          fullWidth
        />
      </div>

      <div className="mt-2 flex justify-end gap-2 border-t border-gray-100 pt-4">
        <Button
          type="button"
          variant="secondary"
          disabled={isSaving}
          onClick={() => {
            void navigate(AppPaths.COMPANY_PIC_SCHEME_ASSIGNMENT)
          }}
        >
          {t('admin.common.cancel')}
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {t('admin.common.save')}
        </Button>
      </div>
    </form>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const CompanyPicSchemeAssignmentDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const {
    data: detail,
    isLoading,
    isError,
    error,
  } = useGetSchemeAssignmentQuery(id)
  // Mirrors the form's current choice so the forms list previews it live
  const [preview, setPreview] = useState<{
    scheme: Scheme | ''
    formTrack: FormTrack
  } | null>(null)

  const backLink = (
    <Link
      to={AppPaths.COMPANY_PIC_SCHEME_ASSIGNMENT}
      className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t(`${KEY}.detail.back`)}
    </Link>
  )

  if (isLoading) {
    return (
      <div aria-busy="true">
        {backLink}
        <div className="space-y-4">
          <div className="h-24 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-64 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    )
  }

  if (isError || !detail) {
    return (
      <div>
        {backLink}
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          {getErrorMessage(t, error, `${KEY}.errors.load`)}
        </div>
      </div>
    )
  }

  const shown = preview ?? {
    scheme: detail.scheme ?? ('' as const),
    formTrack: detail.formTrack,
  }

  return (
    <div>
      {backLink}

      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {detail.fullName}
          </h1>
          <p className="mt-0.5 text-sm text-gray-600">
            {detail.agentCode} · {t(`${KEY}.fields.nik`)}: {detail.nik}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600">
            <span>{t(`${KEY}.fields.status`)}</span>
            <StatusBadge status={detail.status} />
            <span>{t('admin.agentApprovals.detail.aaji')}</span>
            <StatusBadge status={detail.adminApproval.status} />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <SectionCard title={t(`${KEY}.detail.sections.assignment`)}>
            {detail.editable ? (
              <AssignmentForm detail={detail} onWatch={setPreview} />
            ) : (
              <>
                <FieldList
                  items={[
                    {
                      label: t(`${KEY}.fields.scheme`),
                      value: detail.scheme,
                    },
                    {
                      label: t(`${KEY}.fields.competencyLevel`),
                      value: detail.competencyLevel,
                    },
                    {
                      label: t(`${KEY}.fields.formTrack`),
                      value: labelOf(t, FORM_TRACK_LABELS, detail.formTrack),
                    },
                    {
                      label: t(`${KEY}.fields.uniqueCode`),
                      value: detail.uniqueCode,
                    },
                  ]}
                />
                <p className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-600">
                  {t(`${KEY}.detail.noteLocked`)}
                </p>
              </>
            )}
          </SectionCard>

          <SectionCard title={t(`${KEY}.detail.sections.forms`)}>
            <ApplicableForms
              scheme={shown.scheme}
              formTrack={shown.formTrack}
            />
          </SectionCard>
        </div>

        <div className="space-y-4">
          <SectionCard title={t(`${KEY}.detail.sections.agent`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.fields.agentCode`),
                  value: detail.agentCode,
                },
                { label: t(`${KEY}.fields.nik`), value: detail.nik },
                { label: t(`${KEY}.fields.email`), value: detail.email },
                {
                  label: t(`${KEY}.fields.phoneNumber`),
                  value: detail.phoneNumber,
                },
                {
                  label: t(`${KEY}.fields.classification`),
                  value: labelOf(
                    t,
                    CLASSIFICATION_LABELS,
                    detail.classification
                  ),
                },
                {
                  label: t(`${KEY}.fields.classificationBasis`),
                  value: detail.classificationBasis,
                  wide: true,
                },
                {
                  label: t(`${KEY}.fields.approvedAt`),
                  value: detail.approvedAt
                    ? formatDisplayDate(detail.approvedAt)
                    : null,
                },
              ]}
            />
          </SectionCard>
        </div>
      </div>
    </div>
  )
}

export default CompanyPicSchemeAssignmentDetailPage
