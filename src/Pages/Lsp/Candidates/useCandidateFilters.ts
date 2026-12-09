import { useCallback, useMemo } from 'react'

import { useSearchParams } from 'react-router-dom'

import type {
  LspCandidatesQueryArgs,
  LspCandidateStepNo,
} from '@project/Types/Features/lsp'
import { FORM_TRACK_LABELS, SCHEME_LABELS } from '@project/Utils/adminLookups'
import { LSP_CANDIDATE_STATUS_LABELS } from '@project/Utils/lspLookups'

import { isStepNo } from './candidateSteps'

const DEFAULT_PAGE_SIZE = 10
/** Most recently updated first. The doc names no default order (assumption). */
export const DEFAULT_SORT = 'updatedAt:desc'

export type FilterKey =
  | 'stage'
  | 'overallStatus'
  | 'scheme'
  | 'formTrack'
  | 'companyId'
  | 'scheduleId'
  | 'assessorId'

/** Filters inside the collapsible "More filters" panel. */
export const MORE_FILTER_KEYS: FilterKey[] = [
  'scheme',
  'formTrack',
  'companyId',
  'scheduleId',
  'assessorId',
]

const pick = <T extends string>(
  labels: Record<T, string>,
  value: string | null
): T | undefined =>
  value !== null && Object.hasOwn(labels, value) ? (value as T) : undefined

export interface CandidateFilters {
  args: LspCandidatesQueryArgs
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

/** Keeps search, filters, sort and pagination of the candidate list in the URL. */
export const useCandidateFilters = (): CandidateFilters => {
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

  const args = useMemo<LspCandidatesQueryArgs>(() => {
    const stageNo = Number(params.get('stage'))
    const stage: LspCandidateStepNo | undefined = isStepNo(stageNo)
      ? stageNo
      : undefined
    const overallStatus = pick(
      LSP_CANDIDATE_STATUS_LABELS,
      params.get('overallStatus')
    )
    const scheme = pick(SCHEME_LABELS, params.get('scheme'))
    const formTrack = pick(FORM_TRACK_LABELS, params.get('formTrack'))
    const companyId = params.get('companyId')
    const scheduleId = params.get('scheduleId')
    const assessorId = params.get('assessorId')

    // exactOptionalPropertyTypes: add keys only when they have a value
    const result: LspCandidatesQueryArgs = { page, pageSize, sort }
    if (q) result.q = q
    if (stage) result.stage = stage
    if (overallStatus) result.overallStatus = overallStatus
    if (scheme) result.scheme = scheme
    if (formTrack) result.formTrack = formTrack
    if (companyId) result.companyId = companyId
    if (scheduleId) result.scheduleId = scheduleId
    if (assessorId) result.assessorId = assessorId
    return result
  }, [params, page, pageSize, q, sort])

  const values: Record<FilterKey, string> = {
    stage: args.stage === undefined ? '' : String(args.stage),
    overallStatus: args.overallStatus ?? '',
    scheme: args.scheme ?? '',
    formTrack: args.formTrack ?? '',
    companyId: args.companyId ?? '',
    scheduleId: args.scheduleId ?? '',
    assessorId: args.assessorId ?? '',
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
      update({ pageSize: value === DEFAULT_PAGE_SIZE ? null : String(value) })
    },
    reset: () => {
      setParams({}, { replace: true })
    },
  }
}
