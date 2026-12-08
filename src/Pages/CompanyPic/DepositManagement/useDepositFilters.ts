import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type {
  DepositQueryArgs,
  DepositStatus,
} from '@project/Types/Features/companyPic'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'submittedAt:desc'
export const DEPOSIT_STATUSES: DepositStatus[] = [
  'PENDING',
  'APPROVED',
  'RETURNED',
]

const isStatus = (value: string | null): value is DepositStatus =>
  value !== null && (DEPOSIT_STATUSES as string[]).includes(value)

/**
 * Keeps the top-up history search, status, sort and paging in the URL, like
 * the other Company PIC lists, so a view (for example "Returned") can be
 * linked to and survives the back button.
 */
export const useDepositFilters = () => {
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
  const rawStatus = params.get('status')
  const status: DepositStatus | '' = isStatus(rawStatus) ? rawStatus : ''

  const args = useMemo<DepositQueryArgs>(() => {
    const result: DepositQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (status) result.status = status
    return result
  }, [page, pageSize, q, sort, status])

  return {
    args,
    q,
    status,
    sort,
    page,
    pageSize,
    isDefaultView: q === '' && status === '',
    setStatus: (value: DepositStatus | '') => {
      update({ status: value })
    },
    /** Shows one status with no search, in a single URL update */
    showOnly: (value: DepositStatus) => {
      update({ status: value, q: null })
    },
    setQuery: (value: string) => {
      update({ q: value.trim() })
    },
    setSort: (value: string) => {
      update({ sort: value === DEFAULT_SORT ? null : value })
    },
    setPage: (value: number) => {
      update({ page: value > 1 ? String(value) : null }, true)
    },
    setPageSize: (value: number) => {
      update({ pageSize: value === DEFAULT_PAGE_SIZE ? null : String(value) })
    },
    reset: () => {
      setParams({}, { replace: true })
    },
  }
}
