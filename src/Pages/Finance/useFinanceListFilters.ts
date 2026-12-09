import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

const DEFAULT_PAGE_SIZE = 10

export interface FinanceListFilters<K extends string> {
  /** Raw filter values (empty string = All) */
  values: Record<K, string>
  q: string
  sort: string
  page: number
  pageSize: number
  /** Active filters inside the "More filters" panel */
  moreActiveCount: number
  isDefaultView: boolean
  setFilter: (key: K, value: string) => void
  setQuery: (q: string) => void
  setSort: (sort: string) => void
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  reset: () => void
  /** Shows one filter value only, clearing the others */
  showOnly: (key: K, value: string) => void
}

/**
 * Keeps search, filters, sort and pagination of a Finance list in the URL, as
 * the Admin lists do. Only the listed keys are read; unknown values are
 * dropped by the caller when it builds the query arguments.
 */
export const useFinanceListFilters = <K extends string>(
  keys: readonly K[],
  defaultSort: string,
  moreKeys: readonly K[] = []
): FinanceListFilters<K> => {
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

  const values = useMemo(
    () =>
      Object.fromEntries(
        keys.map((key) => [key, params.get(key) ?? ''])
      ) as Record<K, string>,
    [keys, params]
  )

  return {
    values,
    q: params.get('q') ?? '',
    sort: params.get('sort') ?? defaultSort,
    page: Math.max(1, Number(params.get('page')) || 1),
    pageSize: Math.max(1, Number(params.get('pageSize')) || DEFAULT_PAGE_SIZE),
    moreActiveCount: moreKeys.filter((key) => values[key] !== '').length,
    isDefaultView:
      [...params.keys()].filter((key) => key !== 'sort').length === 0,
    setFilter: (key, value) => {
      update({ [key]: value })
    },
    setQuery: (value) => {
      update({ q: value.trim() })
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
    showOnly: (key, value) => {
      setParams({ [key]: value }, { replace: true })
    },
  }
}

/** Keeps a URL value only when it is one of the allowed codes. */
export const pickCode = <T extends string>(
  labels: Record<T, string>,
  value: string
): T | undefined =>
  value !== '' && Object.hasOwn(labels, value) ? (value as T) : undefined
