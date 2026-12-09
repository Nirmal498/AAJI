import { useRef, useState } from 'react'

import { Download, Eye, History, Mail, RotateCcw, Search } from 'lucide-react'
import type React from 'react'

import DataTable, { type Column } from '@project/Components/Admin/DataTable'
import IconButton from '@project/Components/Admin/IconButton'
import PageHeader from '@project/Components/Admin/PageHeader'
import StatusBadge from '@project/Components/Admin/StatusBadge'
import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import { useAppTranslation } from '@project/i18n'
import { getErrorMessage } from '@project/Mocks/AajiAdmin/mockEngine'
import {
  useGetLspCertificatesQuery,
  useResendLspCertificateMutation,
} from '@project/Store/Api/lsp.api'
import type { LspCertificateListItem } from '@project/Types/Features/lsp'
import { SCHEME_LABELS, toOptions } from '@project/Utils/adminLookups'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import {
  LSP_CERTIFICATE_STATUS_LABELS,
  lspOptions,
} from '@project/Utils/lspLookups'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

import CertificateDetailDialog from './CertificateDetailDialog'
import CertificateHistoryDialog from './CertificateHistoryDialog'
import { canDeliverCertificate } from './certificateRules'
import { useCertificateFilters } from './useCertificateFilters'

const SEARCH_DEBOUNCE_MS = 300
const KEY = 'lsp.certificates'

const CertificatesListPage: React.FC = () => {
  const { t } = useAppTranslation()
  const filters = useCertificateFilters()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const [viewTarget, setViewTarget] = useState<LspCertificateListItem | null>(
    null
  )
  const [historyTarget, setHistoryTarget] =
    useState<LspCertificateListItem | null>(null)

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetLspCertificatesQuery(args)
  const [resend] = useResendLspCertificateMutation()

  const withAll = (options: { value: string; label: string }[]) => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const handleSearchChange = (value: string) => {
    setSearchText(value)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      filters.setQuery(value)
    }, SEARCH_DEBOUNCE_MS)
  }

  const handleReset = () => {
    clearTimeout(searchTimer.current)
    setSearchText('')
    filters.reset()
  }

  // Static prototype: no file exists yet, so the download only confirms the action.
  const handleDownload = (row: LspCertificateListItem) => {
    showSuccessToast(
      t(`${KEY}.toast.downloaded`, { no: row.certificateNo ?? '' })
    )
  }

  const handleResend = (row: LspCertificateListItem) => {
    resend(row.id)
      .unwrap()
      .then(() => {
        showSuccessToast(
          t(`${KEY}.toast.resent`, { no: row.certificateNo ?? '' })
        )
      })
      .catch((err: unknown) => {
        showErrorToast(getErrorMessage(t, err, `${KEY}.errors.resend`))
      })
  }

  const columns: Column<LspCertificateListItem>[] = [
    {
      key: 'certificateNo',
      header: t(`${KEY}.columns.certificateNo`),
      sortable: true,
      className: 'font-mono text-xs whitespace-nowrap text-gray-900',
      cell: (row) => row.certificateNo ?? '–',
    },
    {
      key: 'fullName',
      header: t(`${KEY}.columns.fullName`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => (
        <div>
          <div>{row.fullName}</div>
          <div className="text-xs font-normal text-gray-500">
            {row.agentCode}
          </div>
        </div>
      ),
    },
    {
      key: 'companyName',
      header: t(`${KEY}.columns.companyName`),
      sortable: true,
      cell: (row) => row.companyName,
    },
    {
      key: 'scheme',
      header: t(`${KEY}.columns.scheme`),
      sortable: true,
      cell: (row) => row.scheme,
    },
    {
      key: 'result',
      header: t(`${KEY}.columns.result`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.result} />,
    },
    {
      key: 'issuedAt',
      header: t(`${KEY}.columns.issuedAt`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.issuedAt),
    },
    {
      key: 'validUntil',
      header: t(`${KEY}.columns.validUntil`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) =>
        row.validUntil
          ? formatDisplayDate(row.validUntil)
          : t(`${KEY}.validUntilTbc`),
    },
    {
      key: 'status',
      header: t(`${KEY}.columns.status`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: t(`${KEY}.columns.actions`),
      stickyRight: true,
      cell: (row) => {
        const no = row.certificateNo ?? row.fullName
        const deliverable = canDeliverCertificate(row.status)
        return (
          <div
            className="flex items-center gap-0.5"
            onClick={(event) => {
              event.stopPropagation()
            }}
          >
            <IconButton
              label={t(`${KEY}.rowActions.view`, { no })}
              icon={Eye}
              onClick={() => {
                setViewTarget(row)
              }}
            />
            <IconButton
              label={t(`${KEY}.rowActions.downloadPdf`, { no })}
              icon={Download}
              disabled={!deliverable}
              onClick={() => {
                handleDownload(row)
              }}
            />
            <IconButton
              label={t(`${KEY}.rowActions.history`, { no })}
              icon={History}
              onClick={() => {
                setHistoryTarget(row)
              }}
            />
            <IconButton
              label={t(`${KEY}.rowActions.resend`, { no })}
              icon={Mail}
              disabled={!deliverable}
              onClick={() => {
                handleResend(row)
              }}
            />
          </div>
        )
      },
    },
  ]

  const resetButton = (
    <Button variant="ghost" size="sm" onClick={handleReset}>
      <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
      {t('admin.common.resetFilters')}
    </Button>
  )

  return (
    <div>
      <PageHeader
        title={t(`${KEY}.title`)}
        description={t(`${KEY}.description`)}
      />

      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-3">
          <div className="relative">
            <Input
              label={t(`${KEY}.search`)}
              type="search"
              fullWidth
              placeholder={t(`${KEY}.searchPlaceholder`)}
              value={searchText}
              className="pl-9"
              onChange={(event) => {
                handleSearchChange(event.target.value)
              }}
            />
            <Search
              className="pointer-events-none absolute bottom-2.5 left-3 h-4 w-4 text-gray-400"
              aria-hidden="true"
            />
          </div>
          <Select
            label={t(`${KEY}.filters.scheme`)}
            fullWidth
            options={withAll(toOptions(t, SCHEME_LABELS))}
            value={values.scheme}
            onChange={(event) => {
              filters.setFilter('scheme', event.target.value)
            }}
          />
          <Select
            label={t(`${KEY}.filters.status`)}
            fullWidth
            options={withAll(lspOptions(t, LSP_CERTIFICATE_STATUS_LABELS))}
            value={values.status}
            onChange={(event) => {
              filters.setFilter('status', event.target.value)
            }}
          />
          <Input
            label={t(`${KEY}.filters.dateFrom`)}
            type="date"
            fullWidth
            value={values.dateFrom}
            max={values.dateTo || undefined}
            onChange={(event) => {
              filters.setFilter('dateFrom', event.target.value)
            }}
          />
          <Input
            label={t(`${KEY}.filters.dateTo`)}
            type="date"
            fullWidth
            value={values.dateTo}
            min={values.dateFrom || undefined}
            onChange={(event) => {
              filters.setFilter('dateTo', event.target.value)
            }}
          />
        </div>
        {!filters.isDefaultView && <div className="mt-3">{resetButton}</div>}
      </div>

      {isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{getErrorMessage(t, error, `${KEY}.errors.loadList`)}</p>
          <Button
            className="mt-3"
            size="sm"
            variant="danger"
            onClick={() => {
              void refetch()
            }}
          >
            {t('admin.common.retry')}
          </Button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(row) => row.id}
          isLoading={isLoading}
          isFetching={isFetching}
          sort={filters.sort}
          onSortChange={filters.setSort}
          onRowClick={setViewTarget}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={1200}
          page={data?.page ?? filters.page}
          pageSize={data?.pageSize ?? filters.pageSize}
          total={data?.total ?? 0}
          onPageChange={filters.setPage}
          onPageSizeChange={filters.setPageSize}
        />
      )}

      <CertificateDetailDialog
        target={viewTarget}
        onClose={() => {
          setViewTarget(null)
        }}
      />
      <CertificateHistoryDialog
        target={historyTarget}
        onClose={() => {
          setHistoryTarget(null)
        }}
      />
    </div>
  )
}

export default CertificatesListPage
