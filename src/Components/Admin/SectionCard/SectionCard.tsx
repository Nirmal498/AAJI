import type { ReactNode } from 'react'
import type React from 'react'

interface SectionCardProps {
  title: string
  children: ReactNode
  className?: string
}

/** Titled white panel used for the sections of a detail page. */
export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  children,
  className = '',
}) => (
  <section
    className={`rounded-lg border border-gray-200 bg-white shadow-sm ${className}`}
  >
    <h2 className="border-b border-gray-200 px-4 py-3 text-sm font-semibold text-gray-900">
      {title}
    </h2>
    <div className="p-4">{children}</div>
  </section>
)

export interface FieldItem {
  label: string
  value: ReactNode
  /** Spans both columns, for long values such as addresses */
  wide?: boolean
}

interface FieldListProps {
  items: FieldItem[]
  /** Columns from the `lg` breakpoint up. Defaults to 2. */
  columns?: 2 | 3
}

/** Read-only label/value grid. Empty values render as an en dash. */
export const FieldList: React.FC<FieldListProps> = ({ items, columns = 2 }) => (
  <dl
    className={`grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 ${columns === 3 ? 'lg:grid-cols-3' : ''}`}
  >
    {items.map(({ label, value, wide }) => (
      <div
        key={label}
        className={
          wide ? `sm:col-span-2 ${columns === 3 ? 'lg:col-span-3' : ''}` : ''
        }
      >
        <dt className="text-xs font-medium text-gray-500">{label}</dt>
        <dd className="mt-0.5 text-sm break-words text-gray-900">
          {value === null || value === undefined || value === '' ? '–' : value}
        </dd>
      </div>
    ))}
  </dl>
)
