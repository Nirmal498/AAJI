import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type { LspAplVerificationsQueryArgs } from '@project/Types/Features/lsp'
import { FORM_TRACK_LABELS, SCHEME_LABELS } from '@project/Utils/adminLookups'
import { LSP_APL_STATUS_LABELS } from '@project/Utils/lspLookups'

const DEFAULT_PAGE_SIZE = 10
/** Oldest submission first (doc 4.4.1) */
export const DEFAULT_SORT = 'submittedAt:asc'
/** The queue opens on the submissions waiting for review (doc 4.4.1) */
export const DEFAULT_STATUS = 'PENDING'
/** URL value that removes the status filter */
export const ALL_STATUSES = 'ALL'

export type FilterKey =
  | 'verificationStatus'
  | 'scheduleId'
  | 'companyId'
  | 'scheme'
  | 'formTrack'
  | 'dateFrom'
  | 'dateTo'
  | 'waitingMoreThanDays'

/** Filters inside the collapsible "More filters" panel. */
export const MORE_FILTER_KEYS: FilterKey[] = [
  'companyId',
  'scheme',
  'formTrack',
  'dateFrom',
  'dateTo',
  'waitingMoreThanDays',
]

const pick = <T extends string>(
  labels: Record<T, string>,
  value: string | null
): T | undefined =>
  value !== null && Object.hasOwn(labels, value) ? (value as T) : undefined

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export interface AplVerificationFilters {
  args: LspAplVerificationsQueryArgs
  /** Raw values for the filter controls. Status uses `ALL` for no filter. */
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

/** Keeps search, filters, sort and pagination of the verification queue in the URL. */
export const useAplVerificationFilters = (): AplVerificationFilters => {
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

  const args = useMemo<LspAplVerificationsQueryArgs>(() => {
    const rawStatus = params.get('status')
    const verificationStatus =
      rawStatus === ALL_STATUSES
        ? undefined
        : (pick(LSP_APL_STATUS_LABELS, rawStatus) ?? DEFAULT_STATUS)
    const scheduleId = params.get('scheduleId')
    const companyId = params.get('companyId')
    const scheme = pick(SCHEME_LABELS, params.get('scheme'))
    const formTrack = pick(FORM_TRACK_LABELS, params.get('formTrack'))
    const dateFrom = params.get('dateFrom')
    const dateTo = params.get('dateTo')
    const waiting = Number(params.get('waitingMoreThanDays'))

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: LspAplVerificationsQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (verificationStatus) result.verificationStatus = verificationStatus
    if (scheduleId) result.scheduleId = scheduleId
    if (companyId) result.companyId = companyId
    if (scheme) result.scheme = scheme
    if (formTrack) result.formTrack = formTrack
    if (dateFrom && ISO_DATE.test(dateFrom)) result.dateFrom = dateFrom
    if (dateTo && ISO_DATE.test(dateTo)) result.dateTo = dateTo
    if (params.get('waitingMoreThanDays') && waiting >= 0) {
      result.waitingMoreThanDays = Math.floor(waiting)
    }
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    verificationStatus: args.verificationStatus ?? ALL_STATUSES,
    scheduleId: args.scheduleId ?? '',
    companyId: args.companyId ?? '',
    scheme: args.scheme ?? '',
    formTrack: args.formTrack ?? '',
    dateFrom: args.dateFrom ?? '',
    dateTo: args.dateTo ?? '',
    waitingMoreThanDays:
      args.waitingMoreThanDays === undefined
        ? ''
        : String(args.waitingMoreThanDays),
  }

  const setFilter = useCallback(
    (key: FilterKey, value: string) => {
      if (key === 'verificationStatus') {
        update({ status: value === DEFAULT_STATUS ? null : value })
        return
      }
      update({ [key]: value })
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
