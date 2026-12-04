import type React from 'react'

export interface StackedBarSegment {
  label: string
  value: number
  /** Tailwind background class */
  className: string
}

interface StackedBarProps {
  segments: StackedBarSegment[]
}

/** One bar split into proportional segments, with a legend showing value and share. */
const StackedBar: React.FC<StackedBarProps> = ({ segments }) => {
  const total = segments.reduce((sum, { value }) => sum + value, 0) || 1

  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-gray-100">
        {segments.map(({ label, value, className }) => (
          <div
            key={label}
            className={className}
            style={{ width: `${String((value / total) * 100)}%` }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        {segments.map(({ label, value, className }) => (
          <li key={label} className="flex items-center gap-2 text-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${className}`}
              aria-hidden="true"
            />
            <span className="text-gray-600">{label}</span>
            <span className="font-semibold text-gray-900">
              {value.toLocaleString()}
            </span>
            <span className="text-gray-500">
              ({String(Math.round((value / total) * 100))}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default StackedBar
