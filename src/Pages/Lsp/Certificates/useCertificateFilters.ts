import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type { LspCertificatesQueryArgs } from '@project/Types/Features/lsp'
import { SCHEME_LABELS } from '@project/Utils/adminLookups'
import { LSP_CERTIFICATE_STATUS_LABELS } from '@project/Utils/lspLookups'

const DEFAULT_PAGE_SIZE = 10
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
/** Most recently issued first. The doc names no default order (assumption). */
export const DEFAULT_SORT = 'issuedAt:desc'

export type FilterKey = 'scheme' | 'status' | 'dateFrom' | 'dateTo'

const pick = <T extends string>(
  labels: Record<T, string>,
  value: string | null
): T | undefined =>
  value !== null && Object.hasOwn(labels, value) ? (value as T) : undefined

export interface CertificateFilters {
  args: LspCertificatesQueryArgs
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

/** Keeps search, filters, sort and pagination of the certificate list in the URL. */
export const useCertificateFilters = (): CertificateFilters => {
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

  const args = useMemo<LspCertificatesQueryArgs>(() => {
    const status = pick(LSP_CERTIFICATE_STATUS_LABELS, params.get('status'))
    const scheme = pick(SCHEME_LABELS, params.get('scheme'))
    const dateFrom = params.get('dateFrom')
    const dateTo = params.get('dateTo')

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: LspCertificatesQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (status) result.status = status
    if (scheme) result.scheme = scheme
    if (dateFrom && ISO_DATE.test(dateFrom)) result.dateFrom = dateFrom
    if (dateTo && ISO_DATE.test(dateTo)) result.dateTo = dateTo
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    scheme: args.scheme ?? '',
    status: args.status ?? '',
    dateFrom: args.dateFrom ?? '',
    dateTo: args.dateTo ?? '',
  }

  const isDefaultView =
    [...params.keys()].filter((key) => key !== 'sort').length === 0

  return {
    args,
    values,
    q,
    sort,
    page,
    pageSize,
    isDefaultView,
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
