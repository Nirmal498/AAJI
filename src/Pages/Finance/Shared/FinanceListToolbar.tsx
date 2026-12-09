import { useEffect, useRef, useState } from 'react'

import { ChevronDown, RotateCcw, Search } from 'lucide-react'
import type React from 'react'

import { Button } from '@project/Components/Common/Button'
import { Input } from '@project/Components/Common/Input'
import { Select } from '@project/Components/Common/Select'
import { useAppTranslation } from '@project/i18n'
import type { SelectOption } from '@project/Utils/adminLookups'

const SEARCH_DEBOUNCE_MS = 300

export interface ToolbarFilter {
  key: string
  label: string
  options: SelectOption[]
  /** Searchable dropdown, for long lists such as companies */
  searchable?: boolean
  /** Date input instead of a dropdown */
  type?: 'date'
}

interface FinanceListToolbarProps {
  searchLabel: string
  searchPlaceholder: string
  query: string
  onQueryChange: (q: string) => void
  filters: ToolbarFilter[]
  /** Shown in the collapsible "More filters" panel */
  moreFilters?: ToolbarFilter[]
  moreActiveCount?: number
  values: Record<string, string>
  onFilterChange: (key: string, value: string) => void
  isDefaultView: boolean
  onReset: () => void
}

/**
 * Search, filters and "More filters" above a Finance list. Same layout as the
 * Admin lists; the values live in the URL (see `useFinanceListFilters`).
 */
const FinanceListToolbar: React.FC<FinanceListToolbarProps> = ({
  searchLabel,
  searchPlaceholder,
  query,
  onQueryChange,
  filters,
  moreFilters = [],
  moreActiveCount = 0,
  values,
  onFilterChange,
  isDefaultView,
  onReset,
}) => {
  const { t } = useAppTranslation()
  const [searchText, setSearchText] = useState(query)
  const [showMore, setShowMore] = useState(moreActiveCount > 0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // The URL can change from outside (reset, "show only" links)
  const [syncedQuery, setSyncedQuery] = useState(query)
  if (query !== syncedQuery) {
    setSyncedQuery(query)
    setSearchText(query)
  }

  useEffect(
    () => () => {
      clearTimeout(timer.current)
    },
    []
  )

  const withAll = (options: SelectOption[]): SelectOption[] => [
    { value: '', label: t('finance.common.all') },
    ...options,
  ]

  const renderFilter = (filter: ToolbarFilter) => {
    const value = values[filter.key] ?? ''
    if (filter.type === 'date') {
      return (
        <Input
          key={filter.key}
          type="date"
          label={filter.label}
          fullWidth
          value={value}
          onChange={(event) => {
            onFilterChange(filter.key, event.target.value)
          }}
        />
      )
    }
    return filter.searchable ? (
      <Select
        searchable
        key={filter.key}
        id={`filter-${filter.key}`}
        label={filter.label}
        fullWidth
        options={withAll(filter.options)}
        value={value}
        onChange={(next) => {
          onFilterChange(filter.key, next)
        }}
      />
    ) : (
      <Select
        key={filter.key}
        label={filter.label}
        fullWidth
        options={withAll(filter.options)}
        value={value}
        onChange={(event) => {
          onFilterChange(filter.key, event.target.value)
        }}
      />
    )
  }

  return (
    <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <Input
            label={searchLabel}
            type="search"
            fullWidth
            placeholder={searchPlaceholder}
            value={searchText}
            className="pl-9"
            onChange={(event) => {
              const next = event.target.value
              setSearchText(next)
              clearTimeout(timer.current)
              timer.current = setTimeout(() => {
                onQueryChange(next)
              }, SEARCH_DEBOUNCE_MS)
            }}
          />
          <Search
            className="pointer-events-none absolute bottom-2.5 left-3 h-4 w-4 text-gray-400"
            aria-hidden="true"
          />
        </div>
        {filters.map(renderFilter)}
      </div>

      {(moreFilters.length > 0 || !isDefaultView) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {moreFilters.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={showMore}
              onClick={() => {
                setShowMore((prev) => !prev)
              }}
            >
              {t('finance.common.moreFilters')}
              {moreActiveCount > 0 && (
                <span className="ml-1.5 rounded-full bg-primary-100 px-1.5 text-xs text-primary-800">
                  {moreActiveCount}
                </span>
              )}
              <ChevronDown
                className={`ml-1 h-4 w-4 transition-transform ${showMore ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </Button>
          )}
          {!isDefaultView && <ResetFiltersButton onReset={onReset} />}
        </div>
      )}

      {showMore && moreFilters.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 md:grid-cols-2 xl:grid-cols-4">
          {moreFilters.map(renderFilter)}
        </div>
      )}
    </div>
  )
}

export const ResetFiltersButton: React.FC<{ onReset: () => void }> = ({
  onReset,
}) => {
  const { t } = useAppTranslation()
  return (
    <Button variant="ghost" size="sm" onClick={onReset}>
      <RotateCcw className="mr-1.5 h-4 w-4" aria-hidden="true" />
      {t('finance.common.resetFilters')}
    </Button>
  )
}

export default FinanceListToolbar
