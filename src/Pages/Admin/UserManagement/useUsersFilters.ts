import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import {
  isSystemRoleCode,
  type SystemRoleCode,
  USER_STATUSES,
  type UsersQueryArgs,
  type UserStatus,
} from '@project/Types/Features/systemAdmin'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'name:asc'

export type FilterKey = 'role' | 'status'

const isRole = (value: string | null): value is SystemRoleCode =>
  value !== null && isSystemRoleCode(value)

const isStatus = (value: string | null): value is UserStatus =>
  value !== null && (USER_STATUSES as readonly string[]).includes(value)

export interface UsersFilters {
  args: UsersQueryArgs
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

/** Keeps search, filters, sort and pagination of the Users list in the URL. */
export const useUsersFilters = (): UsersFilters => {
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

  const args = useMemo<UsersQueryArgs>(() => {
    const role = params.get('role')
    const status = params.get('status')

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: UsersQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (isRole(role)) result.role = role
    if (isStatus(status)) result.status = status
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    role: args.role ?? '',
    status: args.status ?? '',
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
      update({
        pageSize: value === DEFAULT_PAGE_SIZE ? null : String(value),
      })
    },
    reset: () => {
      setParams({}, { replace: true })
    },
  }
}
