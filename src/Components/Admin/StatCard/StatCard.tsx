import { Link } from 'react-router-dom'
import type React from 'react'

interface StatCardProps {
  label: string
  value: number
  /** Makes the whole card a link */
  to?: string
}

const cardClass =
  'block rounded-lg border border-gray-200 bg-white p-4 shadow-sm'

/** Single number with a label. Optionally links to a list. */
const StatCard: React.FC<StatCardProps> = ({ label, value, to }) => {
  const content = (
    <>
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-gray-900">
        {value.toLocaleString()}
      </p>
    </>
  )

  return to ? (
    <Link
      to={to}
      className={`${cardClass} transition-colors hover:border-primary-300 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:outline-none`}
    >
      {content}
    </Link>
  ) : (
    <div className={cardClass}>{content}</div>
  )
}

export default StatCard
