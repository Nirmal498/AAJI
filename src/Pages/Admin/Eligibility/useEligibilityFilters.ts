import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type { EligibilityQueryArgs } from '@project/Types/Features/admin'
import {
  CLASSIFICATION_LABELS,
  ELIGIBILITY_STATUS_LABELS,
  SCHEME_LABELS,
  VERIFICATION_STATUS_LABELS,
} from '@project/Utils/adminLookups'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'sequenceNumber:asc'
/** URL value meaning "no filter" for the filter that has a default. */
const ALL = 'ALL'

export type FilterKey =
  | 'eligibilityStatus'
  | 'financialVerificationStatus'
  | 'companyId'
  | 'scheme'
  | 'classification'

/** Filters inside the collapsible "More filters" panel. */
export const MORE_FILTER_KEYS: FilterKey[] = [
  'companyId',
  'scheme',
  'classification',
]

const pick = <T extends string>(
  labels: Record<T, string>,
  value: string | null
): T | undefined =>
  value !== null && Object.hasOwn(labels, value) ? (value as T) : undefined

export interface EligibilityFilters {
  args: EligibilityQueryArgs
  /** Raw values for the filter controls (empty string = All) */
  values: Record<FilterKey, string>
  q: string
  sort: string
  page: number
  pageSize: number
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
 * Keeps search, filters, sort and pagination in the URL.
 * Default view = Eligibility status Pending (prototype spec 7.1).
 */
export const useEligibilityFilters = (): EligibilityFilters => {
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

  const args = useMemo<EligibilityQueryArgs>(() => {
    const rawStatus = params.get('eligibilityStatus')
    const eligibilityStatus =
      rawStatus === null
        ? 'PENDING'
        : rawStatus === ALL
          ? undefined
          : pick(ELIGIBILITY_STATUS_LABELS, rawStatus)
    const financialVerificationStatus = pick(
      VERIFICATION_STATUS_LABELS,
      params.get('financialVerificationStatus')
    )
    const scheme = pick(SCHEME_LABELS, params.get('scheme'))
    const classification = pick(
      CLASSIFICATION_LABELS,
      params.get('classification')
    )
    const companyId = params.get('companyId')

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: EligibilityQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (eligibilityStatus) result.eligibilityStatus = eligibilityStatus
    if (financialVerificationStatus) {
      result.financialVerificationStatus = financialVerificationStatus
    }
    if (scheme) result.scheme = scheme
    if (classification) result.classification = classification
    if (companyId) result.companyId = companyId
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    eligibilityStatus: args.eligibilityStatus ?? '',
    financialVerificationStatus: args.financialVerificationStatus ?? '',
    companyId: args.companyId ?? '',
    scheme: args.scheme ?? '',
    classification: args.classification ?? '',
  }

  const setFilter = useCallback(
    (key: FilterKey, value: string) => {
      update({
        [key]: key === 'eligibilityStatus' && value === '' ? ALL : value,
      })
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
