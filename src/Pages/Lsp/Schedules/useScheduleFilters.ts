import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type { LspSchedulesQueryArgs } from '@project/Types/Features/lsp'
import { FORM_TRACK_LABELS, SCHEME_LABELS } from '@project/Utils/adminLookups'
import {
  LSP_SCHEDULE_MODE_LABELS,
  LSP_SCHEDULE_STATUS_LABELS,
} from '@project/Utils/lspLookups'

const DEFAULT_PAGE_SIZE = 10
/** Default sort: start date ascending (doc 4.2.1) */
export const DEFAULT_SORT = 'startDate:asc'

export type FilterKey =
  | 'status'
  | 'scheme'
  | 'formTrack'
  | 'mode'
  | 'centerId'
  | 'assessorId'
  | 'hasSeats'
  | 'dateFrom'
  | 'dateTo'

/** Filters inside the collapsible "More filters" panel. */
export const MORE_FILTER_KEYS: FilterKey[] = [
  'centerId',
  'assessorId',
  'hasSeats',
  'dateFrom',
  'dateTo',
]

const pick = <T extends string>(
  labels: Record<T, string>,
  value: string | null
): T | undefined =>
  value !== null && Object.hasOwn(labels, value) ? (value as T) : undefined

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export interface ScheduleFilters {
  args: LspSchedulesQueryArgs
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

/** Keeps search, filters, sort and pagination of the schedule list in the URL. */
export const useScheduleFilters = (): ScheduleFilters => {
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

  const args = useMemo<LspSchedulesQueryArgs>(() => {
    const status = pick(LSP_SCHEDULE_STATUS_LABELS, params.get('status'))
    const scheme = pick(SCHEME_LABELS, params.get('scheme'))
    const formTrack = pick(FORM_TRACK_LABELS, params.get('formTrack'))
    const mode = pick(LSP_SCHEDULE_MODE_LABELS, params.get('mode'))
    const centerId = params.get('centerId')
    const assessorId = params.get('assessorId')
    const hasSeats = params.get('hasSeats')
    const dateFrom = params.get('dateFrom')
    const dateTo = params.get('dateTo')

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: LspSchedulesQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (status) result.status = status
    if (scheme) result.scheme = scheme
    if (formTrack) result.formTrack = formTrack
    if (mode) result.mode = mode
    if (centerId) result.centerId = centerId
    if (assessorId) result.assessorId = assessorId
    if (hasSeats === 'yes') result.hasAvailableSeats = true
    if (hasSeats === 'no') result.hasAvailableSeats = false
    if (dateFrom && ISO_DATE.test(dateFrom)) result.dateFrom = dateFrom
    if (dateTo && ISO_DATE.test(dateTo)) result.dateTo = dateTo
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    status: args.status ?? '',
    scheme: args.scheme ?? '',
    formTrack: args.formTrack ?? '',
    mode: args.mode ?? '',
    centerId: args.centerId ?? '',
    assessorId: args.assessorId ?? '',
    hasSeats:
      args.hasAvailableSeats === undefined
        ? ''
        : args.hasAvailableSeats
          ? 'yes'
          : 'no',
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
