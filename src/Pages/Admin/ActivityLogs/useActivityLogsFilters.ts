import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import {
  ACTIVITY_MODULES,
  type ActivityLogsQueryArgs,
  type ActivityModule,
} from '@project/Types/Features/logs'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'timestamp:desc'
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export type FilterKey = 'userId' | 'module' | 'dateFrom' | 'dateTo'

const isModule = (value: string | null): value is ActivityModule =>
  value !== null && (ACTIVITY_MODULES as readonly string[]).includes(value)

const validDate = (value: string | null): string =>
  value !== null && ISO_DATE.test(value) ? value : ''

export interface ActivityLogsFilters {
  args: ActivityLogsQueryArgs
  /** Raw values for the filter controls (empty string = All) */
  values: Record<FilterKey, string>
  q: string
  sort: string
  page: number
  pageSize: number
  isDefaultView: boolean
  setFilter: (key: FilterKey, value: string) => void
  setQuery: (q: string) => void
  setSort: (sort: string) => void
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  reset: () => void
}

/** Keeps search, filters, date range, sort and pagination in the URL. */
export const useActivityLogsFilters = (): ActivityLogsFilters => {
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

  const args = useMemo<ActivityLogsQueryArgs>(() => {
    const userId = params.get('userId')
    const module = params.get('module')
    const dateFrom = validDate(params.get('dateFrom'))
    const dateTo = validDate(params.get('dateTo'))

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: ActivityLogsQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (userId) result.userId = userId
    if (isModule(module)) result.module = module
    if (dateFrom) result.dateFrom = dateFrom
    if (dateTo) result.dateTo = dateTo
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    userId: args.userId ?? '',
    module: args.module ?? '',
    dateFrom: args.dateFrom ?? '',
    dateTo: args.dateTo ?? '',
  }

  return {
    args,
    values,
    q,
    sort,
    page,
    pageSize,
    isDefaultView:
      [...params.keys()].filter((key) => key !== 'sort').length === 0,
    setFilter: (key, value) => {
      update({ [key]: value })
    },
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
      update({ pageSize: value === DEFAULT_PAGE_SIZE ? null : String(value) })
    },
    reset: () => {
      setParams({}, { replace: true })
    },
  }
}
