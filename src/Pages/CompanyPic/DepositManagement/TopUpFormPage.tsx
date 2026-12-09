import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import type React from 'react'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import Loader from '@project/Components/Common/Loader'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, companyPicDepositDetailPath } from '@project/Routes/paths'
import {
  useGetDepositQuery,
  useGetDepositSummaryQuery,
  useResubmitDepositMutation,
  useSubmitDepositMutation,
} from '@project/Store/Api/companyPic.api'
import type {
  DepositSummary,
  SubmitDepositArgs,
} from '@project/Types/Features/companyPic'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'
import { formatCurrency } from '@project/Utils/stringUtils'

import { errorCodeOf, FIELD_OF_ERROR } from './topUpErrors'
import TopUpForm from './TopUpForm'

const KEY = 'companyPic.depositManagement'

/** Left column: what to do before and after submitting. */
const Instructions: React.FC<{ summary: DepositSummary | undefined }> = ({
  summary,
}) => {
  const { t } = useAppTranslation()
  const money = (value: number) => formatCurrency(value, 'IDR')
  return (
    <aside className="space-y-4 rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
      <ol className="space-y-3">
        {(['transfer', 'record', 'verify'] as const).map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-semibold text-white">
              {index + 1}
            </span>
            <div>
              <p className="font-medium text-gray-900">
                {t(`${KEY}.steps.${step}.title`)}
              </p>
              <p className="text-xs text-gray-600">
                {t(`${KEY}.steps.${step}.text`)}
              </p>
            </div>
          </li>
        ))}
      </ol>

      {summary && (
        <>
          <dl className="space-y-1 rounded-md border border-gray-200 bg-white p-3 text-xs">
            <dt className="font-semibold text-gray-900">
              {t(`${KEY}.account.title`)}
            </dt>
            <dd>{summary.transferAccount.accountName}</dd>
            <dd>{summary.transferAccount.bankName}</dd>
            <dd className="font-mono">
              {summary.transferAccount.accountNumber}
            </dd>
          </dl>

          <dl className="space-y-1 text-xs">
            <div className="flex justify-between gap-2">
              <dt>{t(`${KEY}.summary.shortfall`)}</dt>
              <dd
                className={`font-semibold ${summary.shortfall > 0 ? 'text-danger-600' : 'text-success-700'}`}
              >
                {money(summary.shortfall)}
              </dd>
            </div>
            {summary.pendingCount > 0 && (
              <div className="flex justify-between gap-2">
                <dt>{t(`${KEY}.summary.pending`)}</dt>
                <dd className="font-semibold text-gray-900">
                  {money(summary.pendingAmount)}
                </dd>
              </div>
            )}
          </dl>
          {summary.pendingCount > 0 && (
            <p className="text-xs text-gray-600">
              {t(`${KEY}.dialog.pendingNote`, {
                count: summary.pendingCount,
              })}
            </p>
          )}
        </>
      )}
    </aside>
  )
}

/**
 * Top-up deposit (`/new`) and the correction of a returned top-up
 * (`/:id/resubmit`) share this page. The Finance remark is shown while
 * correcting, so the PIC knows what to fix.
 */
const TopUpFormPage: React.FC = () => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [params] = useSearchParams()
  const isResubmit = id !== undefined
  const resubmitId = id ?? ''
  const prefill = Number(params.get('amount'))
  const { data: summary } = useGetDepositSummaryQuery(undefined, {
    refetchOnMountOrArgChange: true,
  })
  const backPath = isResubmit
    ? companyPicDepositDetailPath(resubmitId)
    : AppPaths.COMPANY_PIC_DEPOSIT_MANAGEMENT
  const onClose = () => {
    void navigate(backPath)
  }
  const {
    data: existing,
    isLoading,
    isError,
    error,
  } = useGetDepositQuery(resubmitId, { skip: !isResubmit })
  const [submitDeposit, { isLoading: isSubmitting }] =
    useSubmitDepositMutation()
  const [resubmitDeposit, { isLoading: isResubmitting }] =
    useResubmitDepositMutation()

  const save = async (values: SubmitDepositArgs): Promise<string | null> => {
    try {
      if (isResubmit) {
        await resubmitDeposit({ id: resubmitId, ...values }).unwrap()
        showSuccessToast(t(`${KEY}.toast.resubmitted`))
      } else {
        await submitDeposit(values).unwrap()
        showSuccessToast(t(`${KEY}.toast.submitted`))
      }
      void navigate(
        isResubmit
          ? companyPicDepositDetailPath(resubmitId)
          : AppPaths.COMPANY_PIC_DEPOSIT_MANAGEMENT
      )
      return null
    } catch (err) {
      const code = errorCodeOf(err) ?? 'save'
      if (!(code in FIELD_OF_ERROR)) {
        const known = ['depositNotFound', 'depositNotReturned'].includes(code)
        showErrorToast(
          known
            ? t(`${KEY}.errors.${code}`)
            : getErrorMessage(t, err, `${KEY}.errors.save`)
        )
      }
      return code
    }
  }

  let form: React.ReactNode
  if (isResubmit && isLoading) {
    form = (
      <div className="flex justify-center py-10 text-primary-600">
        <Loader size="lg" />
      </div>
    )
  } else if (isResubmit && (isError || !existing)) {
    form = (
      <p role="alert" className="text-sm text-danger-700">
        {getErrorMessage(t, error, `${KEY}.errors.load`)}
      </p>
    )
  } else {
    form = (
      <>
        {existing?.remark && (
          <div className="mb-4 rounded-lg border border-warning-200 bg-warning-50 p-3 text-sm text-warning-900">
            <p className="font-medium">{t(`${KEY}.detail.financeRemark`)}</p>
            <p className="mt-1">{existing.remark}</p>
          </div>
        )}
        <TopUpForm
          defaultValues={
            existing
              ? {
                  amount: String(existing.amount),
                  transferDate: existing.transferDate,
                  bankReference: existing.bankReference,
                  proof: null,
                }
              : Number.isInteger(prefill) && prefill > 0
                ? { amount: String(prefill) }
                : {}
          }
          suggestedAmount={isResubmit ? 0 : (summary?.shortfall ?? 0)}
          submitLabel={
            isResubmit ? t(`${KEY}.detail.resubmit`) : t(`${KEY}.form.submit`)
          }
          isSubmitting={isSubmitting || isResubmitting}
          onSubmit={save}
          onCancel={onClose}
        />
      </>
    )
  }

  return (
    <div>
      <Link
        to={backPath}
        className="mb-3 inline-flex items-center gap-1 text-sm text-primary-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {isResubmit ? t(`${KEY}.detail.back`) : t(`${KEY}.back`)}
      </Link>
      <PageHeader
        title={
          isResubmit ? t(`${KEY}.detail.resubmitTitle`) : t(`${KEY}.form.title`)
        }
        description={t(`${KEY}.form.description`)}
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <SectionCard title={t(`${KEY}.form.details`)}>{form}</SectionCard>
        </div>
        <div className="lg:col-span-2">
          <Instructions summary={summary} />
        </div>
      </div>
    </div>
  )
}

export default TopUpFormPage
