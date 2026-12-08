import { MapPin } from 'lucide-react'
import type React from 'react'

import { Select } from '@project/Components/Common/Select'
import { useAppTranslation } from '@project/i18n'

import { useScheduleLookups } from './useScheduleLookups'

interface CenterSelectProps {
  id: string
  label: string
  value: string
  onChange: (centerId: string) => void
  onBlur?: () => void
  /** i18n key of the validation error */
  errorKey?: string | undefined
  disabled?: boolean
  buttonRef?: (element: HTMLButtonElement | null) => void
}

/**
 * Searchable Assessment Center picker. Centers and their addresses are AAJI
 * Admin master data, so the address is shown read-only and never typed here.
 * Only active centers can be chosen; an inactive one already saved stays
 * visible.
 */
const CenterSelect: React.FC<CenterSelectProps> = ({
  id,
  label,
  value,
  onChange,
  onBlur,
  errorKey,
  disabled = false,
  buttonRef,
}) => {
  const { t } = useAppTranslation()
  const { centers, activeCenters } = useScheduleLookups()

  const options = activeCenters
    .concat(
      centers.filter(
        (center) => center.id === value && center.status !== 'ACTIVE'
      )
    )
    // City in the label so the search also matches the city
    .map((center) => ({
      value: center.id,
      label: `${center.name} (${center.city})`,
    }))
  const selected = centers.find((center) => center.id === value)

  return (
    <div className="mb-4">
      <Select
        searchable
        id={id}
        label={label}
        options={options}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={t('lsp.schedules.selectPlaceholder')}
        error={errorKey ? t(errorKey) : undefined}
        disabled={disabled}
        buttonRef={buttonRef}
        fullWidth
      />
      {selected && (
        <p className="mt-1.5 flex items-start gap-1.5 text-sm text-gray-600">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <span className="sr-only">
              {t('lsp.schedules.centerAddress')}:{' '}
            </span>
            {selected.address}
          </span>
        </p>
      )}
    </div>
  )
}

export default CenterSelect
