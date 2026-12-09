import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type { LspEnrollmentsQueryArgs } from '@project/Types/Features/lsp'
import { FORM_TRACK_LABELS, SCHEME_LABELS } from '@project/Utils/adminLookups'
import {
  LSP_ENROLLMENT_STATUS_LABELS,
  LSP_INVITATION_STATUS_LABELS,
} from '@project/Utils/lspLookups'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'sessionDate:asc'

export type FilterKey =
  | 'scheduleId'
  | 'enrollmentStatus'
  | 'invitationStatus'
  | 'companyId'
  | 'scheme'
  | 'formTrack'
  | 'dateFrom'
  | 'dateTo'

/** Filters inside the collapsible "More filters" panel. */
export const MORE_FILTER_KEYS: FilterKey[] = [
  'companyId',
  'scheme',
  'formTrack',
  'dateFrom',
  'dateTo',
]

const pick = <T extends string>(
  labels: Record<T, string>,
  value: string | null
): T | undefined =>
  value !== null && Object.hasOwn(labels, value) ? (value as T) : undefined

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export interface EnrollmentFilters {
  args: LspEnrollmentsQueryArgs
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

/** Keeps search, filters, sort and pagination of the enrollment list in the URL. */
export const useEnrollmentFilters = (): EnrollmentFilters => {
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

  const args = useMemo<LspEnrollmentsQueryArgs>(() => {
    const scheduleId = params.get('scheduleId')
    const enrollmentStatus = pick(
      LSP_ENROLLMENT_STATUS_LABELS,
      params.get('enrollmentStatus')
    )
    const invitationStatus = pick(
      LSP_INVITATION_STATUS_LABELS,
      params.get('invitationStatus')
    )
    const companyId = params.get('companyId')
    const scheme = pick(SCHEME_LABELS, params.get('scheme'))
    const formTrack = pick(FORM_TRACK_LABELS, params.get('formTrack'))
    const dateFrom = params.get('dateFrom')
    const dateTo = params.get('dateTo')

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: LspEnrollmentsQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (scheduleId) result.scheduleId = scheduleId
    if (enrollmentStatus) result.enrollmentStatus = enrollmentStatus
    if (invitationStatus) result.invitationStatus = invitationStatus
    if (companyId) result.companyId = companyId
    if (scheme) result.scheme = scheme
    if (formTrack) result.formTrack = formTrack
    if (dateFrom && ISO_DATE.test(dateFrom)) result.dateFrom = dateFrom
    if (dateTo && ISO_DATE.test(dateTo)) result.dateTo = dateTo
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    scheduleId: args.scheduleId ?? '',
    enrollmentStatus: args.enrollmentStatus ?? '',
    invitationStatus: args.invitationStatus ?? '',
    companyId: args.companyId ?? '',
    scheme: args.scheme ?? '',
    formTrack: args.formTrack ?? '',
    dateFrom: args.dateFrom ?? '',
    dateTo: args.dateTo ?? '',
  }

  const setFilter = useCallback(
    (key: FilterKey, value: string) => {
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
