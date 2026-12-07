import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import {
  AUDIT_ACTIONS,
  AUDIT_ENTITY_TYPES,
  type AuditAction,
  type AuditEntityType,
  type AuditLogsQueryArgs,
  isLogRoleCode,
  type LogRoleCode,
} from '@project/Types/Features/logs'

const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'timestamp:desc'
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export type FilterKey =
  'userId' | 'role' | 'action' | 'entityType' | 'dateFrom' | 'dateTo'

const isAction = (value: string | null): value is AuditAction =>
  value !== null && (AUDIT_ACTIONS as readonly string[]).includes(value)

const isEntityType = (value: string | null): value is AuditEntityType =>
  value !== null && (AUDIT_ENTITY_TYPES as readonly string[]).includes(value)

const isRole = (value: string | null): value is LogRoleCode =>
  value !== null && isLogRoleCode(value)

const validDate = (value: string | null): string =>
  value !== null && ISO_DATE.test(value) ? value : ''

export interface AuditLogsFilters {
  args: AuditLogsQueryArgs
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
export const useAuditLogsFilters = (): AuditLogsFilters => {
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

  const args = useMemo<AuditLogsQueryArgs>(() => {
    const userId = params.get('userId')
    const role = params.get('role')
    const action = params.get('action')
    const entityType = params.get('entityType')
    const dateFrom = validDate(params.get('dateFrom'))
    const dateTo = validDate(params.get('dateTo'))

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: AuditLogsQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (userId) result.userId = userId
    if (isRole(role)) result.role = role
    if (isAction(action)) result.action = action
    if (isEntityType(entityType)) result.entityType = entityType
    if (dateFrom) result.dateFrom = dateFrom
    if (dateTo) result.dateTo = dateTo
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    userId: args.userId ?? '',
    role: args.role ?? '',
    action: args.action ?? '',
    entityType: args.entityType ?? '',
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
