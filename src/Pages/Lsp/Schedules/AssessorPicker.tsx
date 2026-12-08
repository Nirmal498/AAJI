import { useState } from 'react'

import { AlertTriangle, Search } from 'lucide-react'
import type React from 'react'

import { useAppTranslation } from '@project/i18n'
import type { Assessor } from '@project/Types/Features/masterData'

const KEY = 'lsp.schedules.assessorPicker'

interface AssessorPickerProps {
  /** Used to make the checkbox ids unique per session */
  idPrefix: string
  label: string
  assessors: Assessor[]
  selectedIds: string[]
  onChange: (ids: string[]) => void
  /** Assessors already booked at an overlapping time, with the schedule code */
  bookedBy: Map<string, string | null>
  /** Assessors from the same company as an enrolled candidate */
  conflictIds: string[]
  error?: string | undefined
  disabled?: boolean
}

/**
 * Searchable multi-select for the assessors of one session.
 * Flags assessors booked at the same date and time, and conflict of interest.
 */
const AssessorPicker: React.FC<AssessorPickerProps> = ({
  idPrefix,
  label,
  assessors,
  selectedIds,
  onChange,
  bookedBy,
  conflictIds,
  error,
  disabled = false,
}) => {
  const { t } = useAppTranslation()
  const [search, setSearch] = useState('')
  const term = search.trim().toLowerCase()
  const visible = assessors.filter(
    (assessor) =>
      !term ||
      assessor.name.toLowerCase().includes(term) ||
      assessor.companyName.toLowerCase().includes(term)
  )

  const toggle = (id: string) => {
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((value) => value !== id)
        : [...selectedIds, id]
    )
  }

  const conflicts = assessors.filter((assessor) =>
    conflictIds.includes(assessor.id)
  )

  return (
    <div className="mb-4">
      <p className="mb-2 text-sm font-medium text-gray-700">
        {label}
        <span className="ml-2 text-xs font-normal text-gray-500">
          {t(`${KEY}.selected`, { count: selectedIds.length })}
        </span>
      </p>
      <div
        className={`rounded-lg border bg-white ${error ? 'border-danger-500' : 'border-gray-300'}`}
      >
        <div className="relative border-b border-gray-200">
          <Search
            className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-gray-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            disabled={disabled}
            aria-label={t(`${KEY}.search`)}
            placeholder={t(`${KEY}.search`)}
            onChange={(event) => {
              setSearch(event.target.value)
            }}
            className="w-full rounded-t-lg bg-transparent py-2 pr-3 pl-9 text-sm focus:outline-none"
          />
        </div>
        <ul className="max-h-48 overflow-y-auto">
          {visible.length === 0 && (
            <li className="px-3 py-2 text-sm text-gray-500">
              {t(`${KEY}.empty`)}
            </li>
          )}
          {visible.map((assessor) => {
            const checkboxId = `${idPrefix}-${assessor.id}`
            const booked = bookedBy.has(assessor.id)
            const bookedCode = bookedBy.get(assessor.id)
            return (
              <li key={assessor.id}>
                <label
                  htmlFor={checkboxId}
                  className="flex cursor-pointer items-start gap-3 px-3 py-2 hover:bg-gray-50"
                >
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={selectedIds.includes(assessor.id)}
                    disabled={disabled}
                    onChange={() => {
                      toggle(assessor.id)
                    }}
                    className="mt-0.5 rounded border-gray-300 text-primary-600 focus:ring-1 focus:ring-primary-500"
                  />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block text-gray-900">{assessor.name}</span>
                    <span className="block text-xs text-gray-500">
                      {assessor.companyName}
                    </span>
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                      booked
                        ? 'bg-warning-100 text-warning-800'
                        : 'bg-success-100 text-success-800'
                    }`}
                  >
                    {booked
                      ? bookedCode
                        ? t(`${KEY}.bookedAt`, { code: bookedCode })
                        : t(`${KEY}.booked`)
                      : t(`${KEY}.available`)}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </div>
      {error && (
        <p className="mt-1 text-sm text-danger-600" role="alert">
          {error}
        </p>
      )}
      {conflicts.length > 0 && (
        <p
          role="status"
          className="mt-2 flex items-start gap-2 rounded-lg border border-warning-200 bg-warning-50 p-3 text-sm text-warning-800"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          {t(`${KEY}.conflict`, {
            names: conflicts.map((assessor) => assessor.name).join(', '),
          })}
        </p>
      )}
    </div>
  )
}

export default AssessorPicker
