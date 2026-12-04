/**
 * Helpers for the static mock endpoints.
 * Everything here goes away when an endpoint switches from `queryFn` to `query`.
 */
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

import type { ListQueryArgs, ListResponse } from '@project/Types/Features/admin'

const DEFAULT_PAGE_SIZE = 10
const MIN_DELAY_MS = 200
const MAX_DELAY_MS = 400

/** Simulates network latency (200 to 400 ms) so loading states are visible. */
export const mockDelay = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(
      resolve,
      MIN_DELAY_MS + Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS)
    )
  })

/**
 * Builds an error in the shape `fetchBaseQuery` would produce.
 * `code` is translated on the client (`admin.errors.<code>`); `message` is the
 * English text a real API would send.
 */
export const mockError = (
  status: number,
  code: string,
  message: string
): { error: FetchBaseQueryError } => ({
  error: { status, data: { code, message } },
})

/**
 * Picks the text to show for an RTK Query error: a translated message for a
 * known error code, else the server message, else the translated fallback.
 */
export const getErrorMessage = (
  t: (key: string) => string,
  error: unknown,
  fallbackKey: string
): string => {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = error.data
    if (typeof data === 'object' && data !== null) {
      const { code, message } = data as { code?: unknown; message?: unknown }
      if (typeof code === 'string') {
        const key = `admin.errors.${code}`
        const translated = t(key)
        if (translated !== key) return translated
      }
      if (typeof message === 'string') return message
    }
  }
  return t(fallbackKey)
}

type SortValue = string | number | null

interface ListQueryOptions<T> {
  /** Text fields that `q` is matched against. */
  searchFields: (row: T) => (string | null | undefined)[]
  /** One accessor per sortable key. */
  sorters: Record<string, (row: T) => SortValue>
  /** Applies the filter arguments. */
  predicate: (row: T) => boolean
}

const compare = (a: SortValue, b: SortValue): number => {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b))
}

/**
 * Applies search, filters, sort and pagination over a static array.
 * Uses the same arguments the real list API will take.
 */
export const runListQuery = <T>(
  rows: T[],
  args: ListQueryArgs,
  { searchFields, sorters, predicate }: ListQueryOptions<T>
): ListResponse<T> => {
  const page = Math.max(1, args.page ?? 1)
  const pageSize = Math.max(1, args.pageSize ?? DEFAULT_PAGE_SIZE)
  const term = args.q?.trim().toLowerCase() ?? ''

  let result = rows.filter(predicate)

  if (term) {
    result = result.filter((row) =>
      searchFields(row).some((field) => field?.toLowerCase().includes(term))
    )
  }

  if (args.sort) {
    const [key = '', direction = 'asc'] = args.sort.split(':')
    const sorter = sorters[key]
    if (sorter) {
      const factor = direction === 'desc' ? -1 : 1
      result = [...result].sort(
        (a, b) => factor * compare(sorter(a), sorter(b))
      )
    }
  }

  const start = (page - 1) * pageSize
  return {
    data: result.slice(start, start + pageSize),
    page,
    pageSize,
    total: result.length,
  }
}
