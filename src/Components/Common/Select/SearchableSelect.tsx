import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { Check, ChevronDown, Search } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'

export interface SelectOption {
  value: string
  label: string
}

export interface SearchableSelectProps {
  label?: string | undefined
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  /** Called when the field loses focus with the list closed (form "touched") */
  onBlur?: (() => void) | undefined
  /** Shown when no option matches `value` */
  placeholder?: string | undefined
  error?: string | undefined
  fullWidth?: boolean | undefined
  disabled?: boolean | undefined
  id?: string | undefined
  name?: string | undefined
  /** Lets a form library focus the field on a validation error */
  buttonRef?: ((element: HTMLButtonElement | null) => void) | undefined
}

/** Height of the open list, in px. Matches `max-h-72` below. */
const PANEL_HEIGHT = 288

/**
 * Searchable mode of `Select`, for long option lists (companies, cities). Not
 * used directly: render `<Select searchable />`.
 *
 * A native `<select>` lets the browser place its popup. On some platforms a
 * long list is drawn over the field, so the release of the opening click picks
 * an option and the popup closes at once. This list always opens directly
 * below the field, or above it when there is no room below.
 */
const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  options,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  fullWidth = false,
  disabled = false,
  id,
  name,
  buttonRef,
}) => {
  const { t } = useAppTranslation()
  const generatedId = useId()
  const fieldId = id ?? name ?? generatedId
  const listId = `${fieldId}-listbox`

  const [isOpen, setIsOpen] = useState(false)
  const [openUp, setOpenUp] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const selected = options.find((option) => option.value === value)

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return term
      ? options.filter((option) => option.label.toLowerCase().includes(term))
      : options
  }, [options, query])

  const open = () => {
    if (disabled) return
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom
      setOpenUp(spaceBelow < PANEL_HEIGHT && rect.top > spaceBelow)
    }
    setQuery('')
    setActiveIndex(
      Math.max(
        0,
        options.findIndex((option) => option.value === value)
      )
    )
    setIsOpen(true)
  }

  const close = (restoreFocus: boolean) => {
    setIsOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
    else onBlur?.()
  }

  const choose = (option: SelectOption) => {
    onChange(option.value)
    close(true)
  }

  // Close on a click outside the field
  useEffect(() => {
    if (!isOpen) return undefined
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
        onBlur?.()
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [isOpen, onBlur])

  useEffect(() => {
    if (isOpen) searchRef.current?.focus()
  }, [isOpen])

  // Keep the highlighted option in view while moving with the keyboard
  useEffect(() => {
    if (!isOpen) return
    const item = listRef.current?.children[activeIndex] as
      HTMLElement | undefined
    item?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, isOpen])

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActiveIndex((index) => Math.min(index + 1, filtered.length - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex((index) => Math.max(index - 1, 0))
        break
      case 'Enter': {
        event.preventDefault()
        const option = filtered[activeIndex]
        if (option) choose(option)
        break
      }
      case 'Escape':
        event.preventDefault()
        close(true)
        break
      case 'Tab':
        close(false)
        break
      default:
        break
    }
  }

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      open()
    }
  }

  const setTriggerRef = (element: HTMLButtonElement | null) => {
    triggerRef.current = element
    buttonRef?.(element)
  }

  const borderClasses = error
    ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500'
    : 'border-gray-300 focus:border-primary-500 focus:ring-primary-500'

  return (
    <div ref={rootRef} className={`relative ${fullWidth ? 'w-full' : ''}`}>
      {label && (
        <label
          htmlFor={fieldId}
          className="mb-2 block text-sm font-medium text-gray-700"
        >
          {label}
        </label>
      )}
      <button
        ref={setTriggerRef}
        id={fieldId}
        name={name}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-4 py-2 text-left text-gray-900 transition-colors duration-200 focus:ring-1 focus:outline-none disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500 ${borderClasses}`}
        onClick={() => {
          if (isOpen) close(true)
          else open()
        }}
        onKeyDown={onTriggerKeyDown}
        onBlur={(event) => {
          // Focus moving into the open list is not a blur of the field
          if (!rootRef.current?.contains(event.relatedTarget)) {
            if (!isOpen) onBlur?.()
          }
        }}
      >
        <span className={`truncate ${selected ? '' : 'text-gray-500'}`}>
          {selected?.label ?? placeholder ?? ''}
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-gray-500"
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          className={`absolute right-0 left-0 z-30 rounded-lg border border-gray-200 bg-white shadow-lg ${
            openUp ? 'bottom-full mb-1' : 'top-full mt-1'
          }`}
        >
          <div className="relative border-b border-gray-100 p-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-gray-400"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              type="text"
              role="combobox"
              aria-controls={listId}
              aria-expanded="true"
              aria-autocomplete="list"
              aria-activedescendant={
                filtered[activeIndex]
                  ? `${fieldId}-option-${String(activeIndex)}`
                  : undefined
              }
              aria-label={t('common.select.searchPlaceholder')}
              placeholder={t('common.select.searchPlaceholder')}
              value={query}
              className="w-full rounded-md border border-gray-300 py-1.5 pr-2 pl-8 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
              onChange={(event) => {
                setQuery(event.target.value)
                setActiveIndex(0)
              }}
              onKeyDown={onSearchKeyDown}
            />
          </div>
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={label ? fieldId : undefined}
            className="max-h-60 overflow-y-auto py-1"
          >
            {filtered.length === 0 ? (
              <li className="px-4 py-2 text-sm text-gray-500">
                {t('common.select.noResults')}
              </li>
            ) : (
              filtered.map((option, index) => {
                const isSelected = option.value === value
                return (
                  <li
                    key={option.value}
                    id={`${fieldId}-option-${String(index)}`}
                    role="option"
                    aria-selected={isSelected}
                    className={`flex cursor-pointer items-center justify-between gap-2 px-4 py-2 text-sm ${
                      index === activeIndex
                        ? 'bg-primary-50 text-primary-900'
                        : 'text-gray-900'
                    }`}
                    onMouseEnter={() => {
                      setActiveIndex(index)
                    }}
                    onMouseDown={(event) => {
                      // Keep focus in the field until the choice is made
                      event.preventDefault()
                    }}
                    onClick={() => {
                      choose(option)
                    }}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-primary-600"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}

      {error && (
        <p
          id={`${fieldId}-error`}
          className="mt-1 text-sm text-danger-600"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export default SearchableSelect
