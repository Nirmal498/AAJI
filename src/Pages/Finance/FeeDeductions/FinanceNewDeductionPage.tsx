import { useMemo } from 'react'

import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertTriangle, HandCoins } from 'lucide-react'
import type React from 'react'
import { z } from 'zod'

import PageHeader from '@project/Components/Admin/PageHeader'
import { SectionCard } from '@project/Components/Admin/SectionCard'
import { Button } from '@project/Components/Common/Button'
import { Select } from '@project/Components/Common/Select'
import Textarea from '@project/Components/Common/Textarea'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import { AppPaths, financeDeductionDetailPath } from '@project/Routes/paths'
import {
  useCreateDeductionMutation,
  useGetCompanyAccountQuery,
  useGetCompanyAccountsQuery,
} from '@project/Store/Api/finance.api'
import type { CompanyAccountDetail } from '@project/Types/Features/finance'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import { money } from '@project/Utils/financeLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import { BackLink, ListError } from '../Shared/DetailStates'

const KEY = 'finance.newDeduction'
const MAX_REMARK_LENGTH = 500

interface FormValues {
  candidateIds: string[]
  remark: string
}

const Stat: React.FC<{ label: string; value: string; tone?: string }> = ({
  label,
  value,
  tone = 'text-gray-900',
}) => (
  <div className="rounded-lg border border-gray-200 bg-white p-3">
    <p className="text-xs font-medium text-gray-500">{label}</p>
    <p className={`mt-1 text-lg font-semibold ${tone}`}>{value}</p>
  </div>
)

interface DeductionFormProps {
  account: CompanyAccountDetail
}

const DeductionForm: React.FC<DeductionFormProps> = ({ account }) => {
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const [create, { isLoading }] = useCreateDeductionMutation()
  /** How many candidates the balance can pay for */
  const affordable = Math.floor(
    Math.max(account.balance, 0) / account.feePerCandidate
  )

  const schema = useMemo(
    () =>
      z.object({
        candidateIds: z
          .array(z.string())
          .min(1, 'finance.validation.candidatesRequired')
          .max(affordable, 'finance.validation.balanceTooLow'),
        remark: z
          .string()
          .trim()
          .max(MAX_REMARK_LENGTH, 'finance.validation.remarkMax'),
      }),
    [affordable]
  )

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { candidateIds: [], remark: '' },
  })
  const selected = useWatch({ control, name: 'candidateIds' })
  const amount = selected.length * account.feePerCandidate
  const after = account.balance - amount
  const allIds = account.candidates.map((candidate) => candidate.id)
  const allSelected = selected.length === allIds.length && allIds.length > 0

  const onSubmit = async (values: FormValues) => {
    try {
      const deduction = await create({
        companyId: account.companyId,
        candidateIds: values.candidateIds,
        remark: values.remark,
      }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast`, {
          number: deduction.deductionNumber,
          invoice: deduction.invoiceNumber,
        })
      )
      void navigate(financeDeductionDetailPath(deduction.id))
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, 'finance.errors.deductionFailed'))
    }
  }

  const candidateError =
    errors.candidateIds?.message ?? errors.candidateIds?.root?.message

  return (
    <form
      noValidate
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event)
      }}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label={t(`${KEY}.stats.balance`)}
          value={money(account.balance)}
        />
        <Stat
          label={t(`${KEY}.stats.fee`)}
          value={money(account.feePerCandidate)}
        />
        <Stat
          label={t(`${KEY}.stats.due`)}
          value={t(`${KEY}.stats.dueValue`, {
            count: account.candidatesDue,
            amount: money(account.feesDue),
          })}
        />
        <Stat
          label={t(`${KEY}.stats.shortfall`)}
          value={account.shortfall > 0 ? money(account.shortfall) : '–'}
          tone={account.shortfall > 0 ? 'text-danger-700' : 'text-gray-900'}
        />
      </div>

      {account.shortfall > 0 && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-warning-200 bg-warning-50 p-3 text-sm text-warning-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-warning-600"
            aria-hidden="true"
          />
          <p>
            {t(`${KEY}.shortfallNote`, {
              count: affordable,
              pending: money(account.pendingTopUps),
            })}
          </p>
        </div>
      )}

      <SectionCard title={t(`${KEY}.candidates.title`)}>
        {account.candidates.length === 0 ? (
          <p className="text-sm text-gray-600">
            {t(`${KEY}.candidates.empty`)}
          </p>
        ) : (
          <>
            <p className="mb-3 text-sm text-gray-600">
              {t(`${KEY}.candidates.hint`)}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-xs font-semibold tracking-wide text-gray-600 uppercase">
                    <th className="w-10 px-3 py-2">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        aria-label={t(`${KEY}.candidates.selectAll`)}
                        checked={allSelected}
                        onChange={(event) => {
                          setValue(
                            'candidateIds',
                            event.target.checked ? allIds : [],
                            { shouldValidate: true }
                          )
                        }}
                      />
                    </th>
                    <th className="px-3 py-2">
                      {t(`${KEY}.candidates.columns.name`)}
                    </th>
                    <th className="px-3 py-2">
                      {t(`${KEY}.candidates.columns.agentCode`)}
                    </th>
                    <th className="px-3 py-2">
                      {t(`${KEY}.candidates.columns.scheme`)}
                    </th>
                    <th className="px-3 py-2">
                      {t(`${KEY}.candidates.columns.approvedAt`)}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {account.candidates.map((candidate) => (
                    <tr
                      key={candidate.id}
                      className="border-b border-gray-100 text-sm text-gray-800"
                    >
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          id={`candidate-${candidate.id}`}
                          value={candidate.id}
                          className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                          {...register('candidateIds')}
                        />
                      </td>
                      <td className="px-3 py-2 font-medium text-gray-900">
                        <label htmlFor={`candidate-${candidate.id}`}>
                          {candidate.fullName}
                        </label>
                      </td>
                      <td className="px-3 py-2">{candidate.agentCode}</td>
                      <td className="px-3 py-2">{candidate.scheme ?? '–'}</td>
                      <td className="px-3 py-2">
                        {formatDisplayDate(candidate.approvedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {candidateError && (
              <p role="alert" className="mt-2 text-sm text-danger-600">
                {t(candidateError, { count: affordable })}
              </p>
            )}
          </>
        )}
      </SectionCard>

      <SectionCard title={t(`${KEY}.summary.title`)}>
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-gray-500">{t(`${KEY}.summary.selected`)}</dt>
            <dd className="mt-0.5 font-semibold text-gray-900">
              {t(`${KEY}.summary.selectedValue`, { count: selected.length })}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">{t(`${KEY}.summary.amount`)}</dt>
            <dd className="mt-0.5 font-semibold text-gray-900">
              {money(amount)}
            </dd>
          </div>
          <div>
            <dt className="text-gray-500">{t(`${KEY}.summary.after`)}</dt>
            <dd
              className={`mt-0.5 font-semibold ${after < 0 ? 'text-danger-700' : 'text-gray-900'}`}
            >
              {money(after)}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-gray-600">{t(`${KEY}.summary.hint`)}</p>
        <div className="mt-4">
          <Textarea
            label={t(`${KEY}.remark`)}
            rows={3}
            fullWidth
            {...register('remark')}
            error={
              errors.remark?.message
                ? t(errors.remark.message, { max: MAX_REMARK_LENGTH })
                : undefined
            }
          />
        </div>
      </SectionCard>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          isDisabled={isLoading}
          onClick={() => {
            void navigate(AppPaths.FINANCE_DEDUCTIONS)
          }}
        >
          {t('finance.common.cancel')}
        </Button>
        <Button
          type="submit"
          isLoading={isLoading}
          isDisabled={account.candidates.length === 0}
        >
          <HandCoins className="mr-1.5 h-4 w-4" aria-hidden="true" />
          {t(`${KEY}.submit`)}
        </Button>
      </div>
    </form>
  )
}

/**
 * Deducts the certification fee of approved candidates from a company's
 * deposit balance (SOW Module 5). The draft invoice is created with it.
 */
const FinanceNewDeductionPage: React.FC = () => {
  const { t } = useAppTranslation()
  const [params, setParams] = useSearchParams()
  const companyId = params.get('companyId') ?? ''

  const accounts = useGetCompanyAccountsQuery()
  const account = useGetCompanyAccountQuery(companyId, { skip: !companyId })

  const options = (accounts.data ?? [])
    .filter((item) => item.candidatesDue > 0 || item.companyId === companyId)
    .map((item) => ({
      value: item.companyId,
      label: t(`${KEY}.companyOption`, {
        name: item.companyName,
        count: item.candidatesDue,
      }),
    }))

  return (
    <div>
      <BackLink to={AppPaths.FINANCE_DEDUCTIONS} label={t(`${KEY}.back`)} />
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
      />

      <div className="mb-4 max-w-xl">
        <Select
          searchable
          id="deduction-company"
          label={t(`${KEY}.company`)}
          fullWidth
          options={options}
          value={companyId}
          placeholder={t(`${KEY}.companyPlaceholder`)}
          onChange={(value) => {
            setParams(value ? { companyId: value } : {}, { replace: true })
          }}
        />
      </div>

      {!companyId ? (
        <p className="rounded-lg border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-600">
          {t(`${KEY}.pickCompany`)}
        </p>
      ) : account.isError ? (
        <ListError
          message={getErrorMessage(
            t,
            account.error,
            'finance.errors.loadDetail'
          )}
          retryLabel={t('finance.common.retry')}
          onRetry={() => {
            void account.refetch()
          }}
        />
      ) : account.data && !account.isFetching ? (
        <DeductionForm key={companyId} account={account.data} />
      ) : (
        <div className="h-64 animate-pulse rounded-lg bg-gray-200" />
      )}
    </div>
  )
}

export default FinanceNewDeductionPage
