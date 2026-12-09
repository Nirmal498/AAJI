import { useState } from 'react'

import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  RefreshCw,
  Send,
  SquarePen,
  UploadCloud,
} from 'lucide-react'
import type React from 'react'

import { FieldList, SectionCard } from '@project/Components/Admin/SectionCard'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import InvoiceDocument from '@project/Components/Finance/InvoiceDocument'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  AppPaths,
  financeDeductionDetailPath,
  financeInvoiceEditPath,
} from '@project/Routes/paths'
import {
  useCaptureTaxInvoiceMutation,
  useGetInvoiceQuery,
  useIssueInvoiceMutation,
  useRefreshCortaxStatusMutation,
  useSendInvoiceToPicMutation,
  useSubmitInvoiceToCortaxMutation,
} from '@project/Store/Api/finance.api'
import type { InvoiceDetail } from '@project/Types/Features/finance'
import { formatDisplayDateTime } from '@project/Utils/dateUtils'
import {
  formatTaxNumber,
  INVOICE_HISTORY_ACTION_LABELS,
  money,
} from '@project/Utils/financeLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import ConfirmActionDialog from '../Shared/ConfirmActionDialog'
import {
  BackLink,
  DetailError,
  DetailHeader,
  DetailLoading,
} from '../Shared/DetailStates'
import FinanceHistoryTable from '../Shared/FinanceHistoryTable'

import TaxInvoiceForm from './TaxInvoiceForm'

const KEY = 'finance.invoiceDetail'

type Step = 'issue' | 'tax' | 'send' | 'done'

/** The next thing Finance has to do on an invoice. */
const nextStep = (invoice: InvoiceDetail): Step => {
  if (invoice.status === 'DRAFT') return 'issue'
  if (invoice.status === 'SENT') return 'done'
  return invoice.taxInvoiceNumber ? 'send' : 'tax'
}

const STEPS: Step[] = ['issue', 'tax', 'send']

const StepList: React.FC<{ current: Step }> = ({ current }) => {
  const { t } = useAppTranslation()
  const currentIndex =
    current === 'done' ? STEPS.length : STEPS.indexOf(current)
  return (
    <ol className="mb-4 space-y-2">
      {STEPS.map((step, index) => {
        const done = index < currentIndex
        const active = index === currentIndex
        return (
          <li key={step} className="flex items-center gap-2 text-sm">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                done
                  ? 'bg-success-100 text-success-800'
                  : active
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-500'
              }`}
              aria-hidden="true"
            >
              {done ? '✓' : index + 1}
            </span>
            <span
              className={
                active ? 'font-semibold text-gray-900' : 'text-gray-600'
              }
            >
              {t(`${KEY}.steps.${step}`)}
            </span>
            <span className="sr-only">
              {done
                ? t(`${KEY}.steps.doneLabel`)
                : active
                  ? t(`${KEY}.steps.currentLabel`)
                  : ''}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

const FinanceInvoiceDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>()
  const { t } = useAppTranslation()
  const navigate = useNavigate()
  const { data: invoice, isLoading, isError, error } = useGetInvoiceQuery(id)

  const [issue, issueState] = useIssueInvoiceMutation()
  const [capture, captureState] = useCaptureTaxInvoiceMutation()
  const [submitCortax, cortaxState] = useSubmitInvoiceToCortaxMutation()
  const [refreshCortax, refreshState] = useRefreshCortaxStatusMutation()
  const [send, sendState] = useSendInvoiceToPicMutation()
  const [confirming, setConfirming] = useState<'issue' | 'send' | null>(null)

  const backLink = (
    <BackLink to={AppPaths.FINANCE_INVOICES} label={t(`${KEY}.back`)} />
  )

  if (isLoading) return <DetailLoading backLink={backLink} />
  if (isError || !invoice) {
    return (
      <DetailError
        backLink={backLink}
        message={getErrorMessage(t, error, 'finance.errors.loadDetail')}
      />
    )
  }

  /** Runs a mutation and shows the outcome as a toast. */
  const run = async (action: () => Promise<unknown>, successKey: string) => {
    try {
      await action()
      showSuccessToast(t(successKey, { number: invoice.invoiceNumber }))
      return true
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, 'finance.errors.invoiceFailed'))
      return false
    }
  }

  const step = nextStep(invoice)
  const npwpMissing = !invoice.billTo.npwp
  const minTaxDate = (invoice.issuedAt ?? invoice.createdAt).slice(0, 10)

  return (
    <div>
      {backLink}

      <DetailHeader
        title={invoice.invoiceNumber}
        subtitle={`${invoice.companyName} · ${money(invoice.totalAmount)}`}
        badges={
          <>
            <span>{t(`${KEY}.status`)}</span>
            <StatusBadge status={invoice.status} />
            <span className="ml-2">{t(`${KEY}.cortax`)}</span>
            <StatusBadge status={invoice.cortaxStatus} />
          </>
        }
        actions={
          <Link
            to={financeDeductionDetailPath(invoice.deductionId)}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary-700 hover:underline"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            {t(`${KEY}.viewDeduction`, { number: invoice.deductionNumber })}
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <InvoiceDocument invoice={invoice} />
        </div>

        <div className="space-y-4">
          <SectionCard title={t(`${KEY}.sections.process`)}>
            <StepList current={step} />

            {step === 'issue' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-700">
                  {npwpMissing
                    ? t(`${KEY}.issue.npwpMissing`)
                    : t(`${KEY}.issue.text`)}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      void navigate(financeInvoiceEditPath(invoice.id))
                    }}
                  >
                    <SquarePen className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    {t(`${KEY}.issue.edit`)}
                  </Button>
                  <Button
                    size="sm"
                    isDisabled={npwpMissing}
                    onClick={() => {
                      setConfirming('issue')
                    }}
                  >
                    <FileCheck2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    {t(`${KEY}.issue.action`)}
                  </Button>
                </div>
              </div>
            )}

            {step === 'tax' && (
              <>
                <p className="mb-3 text-sm text-gray-700">
                  {t(`${KEY}.taxForm.text`)}
                </p>
                <TaxInvoiceForm
                  minDate={minTaxDate}
                  isSubmitting={captureState.isLoading}
                  onSubmit={(values) => {
                    void run(
                      () => capture({ id: invoice.id, ...values }).unwrap(),
                      `${KEY}.toast.taxCaptured`
                    )
                  }}
                />
              </>
            )}

            {step === 'send' && (
              <div className="space-y-3">
                <p className="text-sm text-gray-700">{t(`${KEY}.send.text`)}</p>
                <Button
                  size="sm"
                  onClick={() => {
                    setConfirming('send')
                  }}
                >
                  <Send className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {t(`${KEY}.send.action`)}
                </Button>
              </div>
            )}

            {step === 'done' && (
              <p className="flex items-start gap-2 text-sm text-success-800">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                {t(`${KEY}.done`, {
                  date: formatDisplayDateTime(invoice.sentAt),
                })}
              </p>
            )}
          </SectionCard>

          <SectionCard title={t(`${KEY}.sections.cortax`)}>
            <div className="mb-3">
              <StatusBadge status={invoice.cortaxStatus} />
            </div>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.fields.taxInvoiceNumber`),
                  value: (
                    <span className="font-mono">
                      {formatTaxNumber(invoice.taxInvoiceNumber) ?? '–'}
                    </span>
                  ),
                },
                {
                  label: t(`${KEY}.fields.cortaxReference`),
                  value: invoice.cortaxReference,
                },
                {
                  label: t(`${KEY}.fields.cortaxSubmittedAt`),
                  value: formatDisplayDateTime(invoice.cortaxSubmittedAt),
                },
                {
                  label: t(`${KEY}.fields.cortaxConfirmedAt`),
                  value: formatDisplayDateTime(invoice.cortaxConfirmedAt),
                },
              ]}
            />
            <p className="mt-3 text-xs text-gray-600">
              {t(`${KEY}.cortaxHint`)}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {invoice.cortaxStatus === 'NOT_SUBMITTED' && (
                <Button
                  size="sm"
                  variant="ghost"
                  isDisabled={!invoice.taxInvoiceNumber}
                  isLoading={cortaxState.isLoading}
                  title={
                    invoice.taxInvoiceNumber
                      ? undefined
                      : t(`${KEY}.cortaxNeedsTax`)
                  }
                  onClick={() => {
                    void run(
                      () => submitCortax(invoice.id).unwrap(),
                      `${KEY}.toast.cortaxSubmitted`
                    )
                  }}
                >
                  <UploadCloud className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {t(`${KEY}.cortaxSubmit`)}
                </Button>
              )}
              {invoice.cortaxStatus === 'SUBMITTED' && (
                <Button
                  size="sm"
                  variant="ghost"
                  isLoading={refreshState.isLoading}
                  onClick={() => {
                    void run(
                      () => refreshCortax(invoice.id).unwrap(),
                      `${KEY}.toast.cortaxRefreshed`
                    )
                  }}
                >
                  <RefreshCw className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  {t(`${KEY}.cortaxRefresh`)}
                </Button>
              )}
            </div>
          </SectionCard>

          <SectionCard title={t(`${KEY}.sections.dates`)}>
            <FieldList
              items={[
                {
                  label: t(`${KEY}.fields.createdAt`),
                  value: formatDisplayDateTime(invoice.createdAt),
                },
                {
                  label: t(`${KEY}.fields.issuedAt`),
                  value: formatDisplayDateTime(invoice.issuedAt),
                },
                {
                  label: t(`${KEY}.fields.sentAt`),
                  value: formatDisplayDateTime(invoice.sentAt),
                },
              ]}
            />
          </SectionCard>
        </div>
      </div>

      <SectionCard title={t(`${KEY}.sections.history`)} className="mt-4">
        <FinanceHistoryTable
          items={invoice.history}
          actionLabels={INVOICE_HISTORY_ACTION_LABELS}
        />
      </SectionCard>

      <ConfirmActionDialog
        isOpen={confirming === 'issue'}
        title={t(`${KEY}.confirmIssue.title`)}
        confirmLabel={t(`${KEY}.issue.action`)}
        isSubmitting={issueState.isLoading}
        onClose={() => {
          setConfirming(null)
        }}
        onConfirm={() => {
          void run(
            () => issue(invoice.id).unwrap(),
            `${KEY}.toast.issued`
          ).then((ok) => {
            if (ok) setConfirming(null)
          })
        }}
      >
        <p>
          {t(`${KEY}.confirmIssue.text`, {
            number: invoice.invoiceNumber,
            company: invoice.companyName,
            amount: money(invoice.totalAmount),
          })}
        </p>
      </ConfirmActionDialog>

      <ConfirmActionDialog
        isOpen={confirming === 'send'}
        title={t(`${KEY}.confirmSend.title`)}
        confirmLabel={t(`${KEY}.send.action`)}
        variant="success"
        isSubmitting={sendState.isLoading}
        onClose={() => {
          setConfirming(null)
        }}
        onConfirm={() => {
          void run(() => send(invoice.id).unwrap(), `${KEY}.toast.sent`).then(
            (ok) => {
              if (ok) setConfirming(null)
            }
          )
        }}
      >
        <p>
          {t(`${KEY}.confirmSend.text`, {
            number: invoice.invoiceNumber,
            company: invoice.companyName,
          })}
        </p>
        {invoice.cortaxStatus !== 'CONFIRMED' && (
          <p className="text-warning-800">
            {t(`${KEY}.confirmSend.cortaxNote`)}
          </p>
        )}
      </ConfirmActionDialog>
    </div>
  )
}

export default FinanceInvoiceDetailPage
