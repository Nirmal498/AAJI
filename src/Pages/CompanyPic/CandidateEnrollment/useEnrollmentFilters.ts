import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type { Scheme } from '@project/Types/Features/admin'
import type {
  EnrollmentQueryArgs,
  EnrollmentStatus,
} from '@project/Types/Features/companyPic'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'sessionDate:asc'
/** Tabs, in workflow order. Same statuses as the LSP Admin. */
export const ENROLLMENT_STATUSES: EnrollmentStatus[] = [
  'PENDING_APPROVAL',
  'ENROLLED',
  'WAITLISTED',
  'REJECTED',
  'TRANSFERRED',
  'CANCELLED',
  'ATTENDED',
  'NO_SHOW',
]
const SCHEMES: Scheme[] = ['JK3', 'JK4']

const isStatus = (value: string | null): value is EnrollmentStatus =>
  value !== null && (ENROLLMENT_STATUSES as string[]).includes(value)
const isScheme = (value: string | null): value is Scheme =>
  value !== null && (SCHEMES as string[]).includes(value)

/** Search, status tab, scheme, sort and paging of the enrollments list, in the URL. */
export const useEnrollmentFilters = () => {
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
  const status: EnrollmentStatus | '' = isStatus(rawStatus) ? rawStatus : ''
  const rawScheme = params.get('scheme')
  const scheme: Scheme | '' = isScheme(rawScheme) ? rawScheme : ''

  const args = useMemo<EnrollmentQueryArgs>(() => {
    const result: EnrollmentQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (status) result.status = status
    if (scheme) result.scheme = scheme
    return result
  }, [page, pageSize, q, sort, status, scheme])

  return {
    args,
    q,
    status,
    scheme,
    sort,
    page,
    pageSize,
    isDefaultView: q === '' && status === '' && scheme === '',
    setStatus: (value: EnrollmentStatus | '') => {
      update({ status: value })
    },
    /** Shows one status with no other filter, in a single URL update */
    showOnly: (value: EnrollmentStatus) => {
      update({ status: value, q: null, scheme: null })
    },
    setScheme: (value: Scheme | '') => {
      update({ scheme: value })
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
