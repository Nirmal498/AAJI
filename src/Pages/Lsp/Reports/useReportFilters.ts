import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type {
  LspReportKey,
  LspReportQueryArgs,
} from '@project/Types/Features/lsp'

const DEFAULT_PAGE_SIZE = 10
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export interface ReportFilters {
  args: LspReportQueryArgs
  q: string
  dateFrom: string
  dateTo: string
  sort: string
  page: number
  pageSize: number
  isDefaultView: boolean
  setQuery: (q: string) => void
  setDateFrom: (value: string) => void
  setDateTo: (value: string) => void
  setSort: (sort: string) => void
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  reset: () => void
}

const validDate = (value: string | null): string =>
  value !== null && ISO_DATE.test(value) ? value : ''

/** Keeps search, date range, sort and pagination of one report in the URL. */
export const useReportFilters = (
  report: LspReportKey,
  defaultSort: string,
  hasDateFilter: boolean
): ReportFilters => {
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
  const sort = params.get('sort') ?? defaultSort
  const dateFrom = hasDateFilter ? validDate(params.get('dateFrom')) : ''
  const dateTo = hasDateFilter ? validDate(params.get('dateTo')) : ''

  const args = useMemo<LspReportQueryArgs>(() => {
    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: LspReportQueryArgs = { report, page, pageSize, sort }
    if (q) result.q = q
    if (dateFrom) result.dateFrom = dateFrom
    if (dateTo) result.dateTo = dateTo
    return result
  }, [report, page, pageSize, sort, q, dateFrom, dateTo])

  const isDefaultView =
    [...params.keys()].filter((key) => key !== 'sort').length === 0

  return {
    args,
    q,
    dateFrom,
    dateTo,
    sort,
    page,
    pageSize,
    isDefaultView,
    setQuery: (value) => {
      update({ q: value.trim() })
    },
    setDateFrom: (value) => {
      update({ dateFrom: value })
    },
    setDateTo: (value) => {
      update({ dateTo: value })
    },
    setSort: (value) => {
      update({ sort: value === defaultSort ? null : value })
    },
    setPage: (value) => {
      update({ page: value > 1 ? String(value) : null }, true)
    },
    setPageSize: (value) => {
      update({ pageSize: value === DEFAULT_PAGE_SIZE ? null : String(value) })
    },
    reset: () => {
      setParams({}, { replace: true })
    },
  }
}
