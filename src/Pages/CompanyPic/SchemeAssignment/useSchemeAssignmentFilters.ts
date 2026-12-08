import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type { SchemeAssignmentQueryArgs } from '@project/Types/Features/companyPic'
import {
  ADMIN_APPROVAL_LABELS,
  CLASSIFICATION_LABELS,
  FORM_TRACK_LABELS,
  SCHEME_LABELS,
} from '@project/Utils/adminLookups'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'agentCode:asc'

export const ASSIGNMENT_STATUS_LABELS = {
  DRAFT: 'admin.status.DRAFT',
  ASSIGNED: 'admin.status.ASSIGNED',
}

export type FilterKey =
  'status' | 'scheme' | 'formTrack' | 'classification' | 'adminApproval'

/** Filters that live in the collapsible "More filters" panel. */
export const MORE_FILTER_KEYS: FilterKey[] = ['classification', 'adminApproval']

const pick = <T extends string>(
  labels: Record<T, string>,
  value: string | null
): T | undefined =>
  value !== null && Object.hasOwn(labels, value) ? (value as T) : undefined

export interface SchemeAssignmentFilters {
  args: SchemeAssignmentQueryArgs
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

/**
 * Keeps search, filters, sort and pagination in the URL, like the Agent
 * Approvals lists.
 */
export const useSchemeAssignmentFilters = (): SchemeAssignmentFilters => {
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

  const args = useMemo<SchemeAssignmentQueryArgs>(() => {
    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: SchemeAssignmentQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    const status = pick(ASSIGNMENT_STATUS_LABELS, params.get('status'))
    if (status) result.status = status
    const scheme = pick(SCHEME_LABELS, params.get('scheme'))
    if (scheme) result.scheme = scheme
    const formTrack = pick(FORM_TRACK_LABELS, params.get('formTrack'))
    if (formTrack) result.formTrack = formTrack
    const classification = pick(
      CLASSIFICATION_LABELS,
      params.get('classification')
    )
    if (classification) result.classification = classification
    const adminApproval = pick(
      ADMIN_APPROVAL_LABELS,
      params.get('adminApproval')
    )
    if (adminApproval) result.adminApproval = adminApproval
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    status: args.status ?? '',
    scheme: args.scheme ?? '',
    formTrack: args.formTrack ?? '',
    classification: args.classification ?? '',
    adminApproval: args.adminApproval ?? '',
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
    moreActiveCount: MORE_FILTER_KEYS.filter((key) => values[key] !== '')
      .length,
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
      update({
        pageSize: value === DEFAULT_PAGE_SIZE ? null : String(value),
      })
    },
    reset: () => {
      setParams({}, { replace: true })
    },
  }
}
