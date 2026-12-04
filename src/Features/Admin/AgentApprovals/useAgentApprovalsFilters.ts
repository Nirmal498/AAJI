import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import {
  ADMIN_APPROVAL_LABELS,
  CLASSIFICATION_LABELS,
  PAYMENT_STATUS_LABELS,
  PIC_APPROVAL_LABELS,
  POSITION_LABELS,
  PRODUCT_TYPE_LABELS,
  SCHEME_LABELS,
} from '@project/Features/Admin/lookups'
import type { AgentApprovalsQueryArgs } from '@project/Features/Admin/types'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'submittedAt:desc'
/** URL value meaning "no filter" for filters that have a non-empty default. */
const ALL = 'ALL'

/** Filter keys that map 1:1 to a string URL parameter. */
export type FilterKey =
  | 'adminApproval'
  | 'picApproval'
  | 'paymentStatus'
  | 'companyId'
  | 'scheme'
  | 'classification'
  | 'position'
  | 'productType'
  | 'officeCity'
  | 'submittedFrom'
  | 'submittedTo'

/** Filters that live in the collapsible "More filters" panel. */
export const MORE_FILTER_KEYS: FilterKey[] = [
  'companyId',
  'scheme',
  'classification',
  'position',
  'productType',
  'officeCity',
  'submittedFrom',
  'submittedTo',
]

const pick = <T extends string>(
  labels: Record<T, string>,
  value: string | null
): T | undefined =>
  value !== null && Object.hasOwn(labels, value) ? (value as T) : undefined

/**
 * Default view = the "pending registrations" list: the AAJI Admin has not
 * decided yet and the Company PIC has approved (SOW Module 3).
 * `ALL` in the URL turns a defaulted filter off.
 */
const withDefault = <T extends string>(
  labels: Record<T, string>,
  value: string | null,
  fallback: T
): T | undefined => {
  if (value === null) return fallback
  if (value === ALL) return undefined
  return pick(labels, value)
}

export interface AgentApprovalsFilters {
  /** Query arguments for the API */
  args: AgentApprovalsQueryArgs
  /** Raw values for the filter controls (empty string = All) */
  values: Record<FilterKey, string>
  q: string
  sort: string
  page: number
  pageSize: number
  /** Number of active filters inside the "More filters" panel */
  moreActiveCount: number
  isDefaultView: boolean
  setFilter: (key: FilterKey, value: string) => void
  setQuery: (q: string) => void
  setSort: (sort: string) => void
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  reset: () => void
}

/**
 * Keeps search, filters, sort and pagination in the URL so a filtered view
 * can be shared and survives the browser back button.
 */
export const useAgentApprovalsFilters = (): AgentApprovalsFilters => {
  const [params, setParams] = useSearchParams()

  const update = useCallback(
    (patch: Record<string, string | null>, keepPage = false) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(patch)) {
            if (value === null || value === '') next.delete(key)
            else next.set(key, value)
          }
          if (!keepPage) next.delete('page')
          return next
        },
        { replace: true }
      )
    },
    [setParams]
  )

  const page = Math.max(1, Number(params.get('page')) || 1)
  const pageSize = Math.max(
    1,
    Number(params.get('pageSize')) || DEFAULT_PAGE_SIZE
  )
  const q = params.get('q') ?? ''
  const sort = params.get('sort') ?? DEFAULT_SORT

  const args = useMemo<AgentApprovalsQueryArgs>(() => {
    const adminApproval = withDefault(
      ADMIN_APPROVAL_LABELS,
      params.get('adminApproval'),
      'PENDING'
    )
    const picApproval = withDefault(
      PIC_APPROVAL_LABELS,
      params.get('picApproval'),
      'APPROVED'
    )
    const paymentStatus = pick(
      PAYMENT_STATUS_LABELS,
      params.get('paymentStatus')
    )
    const scheme = pick(SCHEME_LABELS, params.get('scheme'))
    const classification = pick(
      CLASSIFICATION_LABELS,
      params.get('classification')
    )
    const position = pick(POSITION_LABELS, params.get('position'))
    const productType = pick(PRODUCT_TYPE_LABELS, params.get('productType'))

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: AgentApprovalsQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (adminApproval) result.adminApproval = adminApproval
    if (picApproval) result.picApproval = picApproval
    if (paymentStatus) result.paymentStatus = paymentStatus
    if (scheme) result.scheme = scheme
    if (classification) result.classification = classification
    if (position) result.position = position
    if (productType) result.productType = productType
    const companyId = params.get('companyId')
    if (companyId) result.companyId = companyId
    const officeCity = params.get('officeCity')
    if (officeCity) result.officeCity = officeCity
    const submittedFrom = params.get('submittedFrom')
    if (submittedFrom) result.submittedFrom = submittedFrom
    const submittedTo = params.get('submittedTo')
    if (submittedTo) result.submittedTo = submittedTo
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    adminApproval: args.adminApproval ?? '',
    picApproval: args.picApproval ?? '',
    paymentStatus: args.paymentStatus ?? '',
    companyId: args.companyId ?? '',
    scheme: args.scheme ?? '',
    classification: args.classification ?? '',
    position: args.position ?? '',
    productType: args.productType ?? '',
    officeCity: args.officeCity ?? '',
    submittedFrom: args.submittedFrom ?? '',
    submittedTo: args.submittedTo ?? '',
  }

  const setFilter = useCallback(
    (key: FilterKey, value: string) => {
      const isDefaulted = key === 'adminApproval' || key === 'picApproval'
      update({ [key]: isDefaulted && value === '' ? ALL : value })
    },
    [update]
  )

  const isDefaultView =
    [...params.keys()].filter((key) => key !== 'sort').length === 0

  return {
    args,
    values,
    q,
    sort,
    page,
    pageSize,
    moreActiveCount: MORE_FILTER_KEYS.filter((key) => values[key] !== '')
      .length,
    isDefaultView,
    setFilter,
    setQuery: (value) => {
      update({ q: value.trim() })
    },
    setSort: (value) => {
      update({ sort: value === DEFAULT_SORT ? null : value })
    },
    setPage: (value) => {
      update({ page: value > 1 ? String(value) : null }, true)
    },
    setPageSize: (value) => {
      update({
        pageSize: value === DEFAULT_PAGE_SIZE ? null : String(value),
      })
    },
    reset: () => {
      setParams({}, { replace: true })
    },
  }
}
