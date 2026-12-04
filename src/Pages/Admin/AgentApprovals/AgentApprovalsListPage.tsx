import { useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'
import {
  Check,
  ChevronDown,
  Eye,
  History as HistoryIcon,
  RotateCcw,
  Search,
  Undo2,
  X,
} from 'lucide-react'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import { useDecideAgentApprovalMutation } from '@project/Features/Admin/adminApi'
import { useGetAgentApprovalsQuery } from '@project/Features/Admin/adminApi'
import { canDecide } from '@project/Features/Admin/AgentApprovals/approvalRules'
import DecisionDialog from '@project/Features/Admin/AgentApprovals/DecisionDialog'
import HistoryDialog from '@project/Features/Admin/AgentApprovals/HistoryDialog'
import {
  type FilterKey,
  MORE_FILTER_KEYS,
  useAgentApprovalsFilters,
} from '@project/Features/Admin/AgentApprovals/useAgentApprovalsFilters'
import DataTable, {
  type Column,
} from '@project/Features/Admin/components/DataTable'
import IconButton from '@project/Features/Admin/components/IconButton'
import PageHeader from '@project/Features/Admin/components/PageHeader'
import StatusBadge from '@project/Features/Admin/components/StatusBadge'
import {
  ADMIN_APPROVAL_LABELS,
  CITY_OPTIONS,
  CLASSIFICATION_LABELS,
  COMPANY_OPTIONS,
  labelOf,
  PAYMENT_STATUS_LABELS,
  PIC_APPROVAL_LABELS,
  POSITION_LABELS,
  PRODUCT_TYPE_LABELS,
  SCHEME_LABELS,
  type SelectOption,
  toOptions,
} from '@project/Features/Admin/lookups'
import { getErrorMessage } from '@project/Features/Admin/mockEngine'
import type {
  AdminDecision,
  AgentApprovalListItem,
} from '@project/Features/Admin/types'
import { useAppTranslation } from '@project/i18n'
import { agentApprovalDetailPath } from '@project/Routes/paths'
import { formatDisplayDate } from '@project/Utils/dateUtils'
import {
  showErrorToast,
  showSuccessToast,
} from '@project/Utils/notificationPopup'

const SEARCH_DEBOUNCE_MS = 300

const KEY = 'admin.agentApprovals'

interface FilterField {
  key: FilterKey
  label: string
  options: SelectOption[]
}

const AgentApprovalsListPage: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useAppTranslation()
  const filters = useAgentApprovalsFilters()
  const { args, values } = filters

  const [searchText, setSearchText] = useState(filters.q)
  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  )
  const [showMore, setShowMore] = useState(filters.moreActiveCount > 0)

  const [decisionTarget, setDecisionTarget] = useState<{
    row: AgentApprovalListItem
    decision: AdminDecision
  } | null>(null)
  const [historyTarget, setHistoryTarget] =
    useState<AgentApprovalListItem | null>(null)

  const { data, isLoading, isFetching, isError, error, refetch } =
    useGetAgentApprovalsQuery(args)
  const [decide, { isLoading: isDeciding }] = useDecideAgentApprovalMutation()

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('admin.common.all') },
    ...options,
  ]

  const primaryFilters: FilterField[] = [
    {
      key: 'adminApproval',
      label: t(`${KEY}.filters.adminApproval`),
      options: toOptions(t, ADMIN_APPROVAL_LABELS),
    },
    {
      key: 'picApproval',
      label: t(`${KEY}.filters.picApproval`),
      options: toOptions(t, PIC_APPROVAL_LABELS),
    },
    {
      key: 'paymentStatus',
      label: t(`${KEY}.filters.paymentStatus`),
      options: toOptions(t, PAYMENT_STATUS_LABELS),
    },
  ]

  const moreFilters: FilterField[] = [
    {
      key: 'companyId',
      label: t(`${KEY}.filters.company`),
      options: COMPANY_OPTIONS,
    },
    {
      key: 'scheme',
      label: t(`${KEY}.filters.scheme`),
      options: toOptions(t, SCHEME_LABELS),
    },
    {
      key: 'classification',
      label: t(`${KEY}.filters.classification`),
      options: toOptions(t, CLASSIFICATION_LABELS),
    },
    {
      key: 'position',
      label: t(`${KEY}.filters.position`),
      options: toOptions(t, POSITION_LABELS),
    },
    {
      key: 'productType',
      label: t(`${KEY}.filters.productType`),
      options: toOptions(t, PRODUCT_TYPE_LABELS),
    },
    {
      key: 'officeCity',
      label: t(`${KEY}.filters.officeCity`),
      options: CITY_OPTIONS,
    },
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

  const handleConfirmDecision = async (
    decision: AdminDecision,
    comment: string
  ) => {
    if (!decisionTarget) return
    try {
      await decide({ id: decisionTarget.row.id, decision, comment }).unwrap()
      showSuccessToast(
        t(`${KEY}.toast.${decision}`, { name: decisionTarget.row.fullName })
      )
      setDecisionTarget(null)
    } catch (err) {
      showErrorToast(getErrorMessage(t, err, 'admin.errors.decisionFailed'))
    }
  }

  const openDetail = (row: AgentApprovalListItem) => {
    void navigate(agentApprovalDetailPath(row.id))
  }

  const columns: Column<AgentApprovalListItem>[] = [
    {
      key: 'sequenceNumber',
      header: t(`${KEY}.columns.sequenceNumber`),
      sortable: true,
      cell: (row) => row.sequenceNumber,
    },
    {
      key: 'fullName',
      header: t(`${KEY}.columns.fullName`),
      sortable: true,
      className: 'font-medium text-gray-900',
      cell: (row) => row.fullName,
    },
    {
      key: 'agentCode',
      header: t(`${KEY}.columns.agentCode`),
      sortable: true,
      cell: (row) => row.agentCode,
    },
    {
      key: 'nik',
      header: t(`${KEY}.columns.nik`),
      sortable: true,
      cell: (row) => <span className="font-mono text-xs">{row.nik}</span>,
    },
    {
      key: 'companyName',
      header: t(`${KEY}.columns.companyName`),
      sortable: true,
      cell: (row) => row.companyName,
    },
    {
      key: 'officeCity',
      header: t(`${KEY}.columns.officeCity`),
      sortable: true,
      cell: (row) => row.officeCity,
    },
    {
      key: 'position',
      header: t(`${KEY}.columns.position`),
      sortable: true,
      cell: (row) => (
        <span title={labelOf(t, POSITION_LABELS, row.position)}>
          {row.position}
        </span>
      ),
    },
    {
      key: 'productType',
      header: t(`${KEY}.columns.productType`),
      sortable: true,
      cell: (row) => labelOf(t, PRODUCT_TYPE_LABELS, row.productType),
    },
    {
      key: 'classification',
      header: t(`${KEY}.columns.classification`),
      sortable: true,
      cell: (row) => labelOf(t, CLASSIFICATION_LABELS, row.classification),
    },
    {
      key: 'scheme',
      header: t(`${KEY}.columns.scheme`),
      sortable: true,
      cell: (row) => row.scheme ?? '–',
    },
    {
      key: 'picApproval',
      header: t(`${KEY}.columns.picApproval`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.picApproval.status} />,
    },
    {
      key: 'adminApproval',
      header: t(`${KEY}.columns.adminApproval`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.adminApproval.status} />,
    },
    {
      key: 'paymentStatus',
      header: t(`${KEY}.columns.paymentStatus`),
      sortable: true,
      cell: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      key: 'submittedAt',
      header: t(`${KEY}.columns.submittedAt`),
      sortable: true,
      className: 'whitespace-nowrap',
      cell: (row) => formatDisplayDate(row.submittedAt),
    },
    {
      key: 'actions',
      header: t(`${KEY}.columns.actions`),
      stickyRight: true,
      cell: (row) => (
        <div
          className="flex items-center gap-0.5"
          onClick={(event) => {
            event.stopPropagation()
          }}
        >
          <IconButton
            label={t(`${KEY}.rowActions.view`, { name: row.fullName })}
            icon={Eye}
            onClick={() => {
              openDetail(row)
            }}
          />
          {canDecide(row) && (
            <>
              <IconButton
                label={t(`${KEY}.rowActions.APPROVED`, { name: row.fullName })}
                icon={Check}
                tone="success"
                onClick={() => {
                  setDecisionTarget({ row, decision: 'APPROVED' })
                }}
              />
              <IconButton
                label={t(`${KEY}.rowActions.REJECTED`, { name: row.fullName })}
                icon={X}
                tone="danger"
                onClick={() => {
                  setDecisionTarget({ row, decision: 'REJECTED' })
                }}
              />
              <IconButton
                label={t(`${KEY}.rowActions.RETURNED`, { name: row.fullName })}
                icon={Undo2}
                tone="warning"
                onClick={() => {
                  setDecisionTarget({ row, decision: 'RETURNED' })
                }}
              />
            </>
          )}
          <IconButton
            label={t(`${KEY}.rowActions.history`, { name: row.fullName })}
            icon={HistoryIcon}
            onClick={() => {
              setHistoryTarget(row)
            }}
          />
        </div>
      ),
    },
  ]

  const renderFilter = ({ key, label, options }: FilterField) => (
    <Select
      key={key}
      label={label}
      fullWidth
      options={withAll(options)}
      value={values[key]}
      onChange={(event) => {
        filters.setFilter(key, event.target.value)
      }}
    />
  )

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

      {/* Search + filters */}
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-4">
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
          {primaryFilters.map(renderFilter)}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={showMore}
            onClick={() => {
              setShowMore((prev) => !prev)
            }}
          >
            {t('admin.common.moreFilters')}
            {filters.moreActiveCount > 0 && (
              <span className="ml-1.5 rounded-full bg-primary-100 px-1.5 text-xs text-primary-800">
                {filters.moreActiveCount}
              </span>
            )}
            <ChevronDown
              className={`ml-1 h-4 w-4 transition-transform ${showMore ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </Button>
          {!filters.isDefaultView && resetButton}
        </div>

        {showMore && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 md:grid-cols-2 xl:grid-cols-4">
            {moreFilters.map(renderFilter)}
            {MORE_FILTER_KEYS.filter((key) => key.startsWith('submitted')).map(
              (key) => (
                <Input
                  key={key}
                  type="date"
                  fullWidth
                  label={t(`${KEY}.filters.${key}`)}
                  value={values[key]}
                  onChange={(event) => {
                    filters.setFilter(key, event.target.value)
                  }}
                />
              )
            )}
          </div>
        )}
      </div>

      {isError ? (
        <div
          role="alert"
          className="rounded-lg border border-danger-200 bg-danger-50 p-4 text-sm text-danger-800"
        >
          <p>{getErrorMessage(t, error, 'admin.errors.loadList')}</p>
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
          onRowClick={openDetail}
          emptyMessage={t(`${KEY}.emptyMessage`)}
          emptyAction={!filters.isDefaultView ? resetButton : undefined}
          minWidth={1500}
          page={data?.page ?? filters.page}
          pageSize={data?.pageSize ?? filters.pageSize}
          total={data?.total ?? 0}
          onPageChange={filters.setPage}
          onPageSizeChange={filters.setPageSize}
        />
      )}

      <DecisionDialog
        decision={decisionTarget?.decision ?? null}
        agentName={decisionTarget?.row.fullName ?? ''}
        isSubmitting={isDeciding}
        onClose={() => {
          setDecisionTarget(null)
        }}
        onConfirm={(decision, comment) => {
          void handleConfirmDecision(decision, comment)
        }}
      />

      <HistoryDialog
        agent={historyTarget}
        onClose={() => {
          setHistoryTarget(null)
        }}
      />
    </div>
  )
}

export default AgentApprovalsListPage
