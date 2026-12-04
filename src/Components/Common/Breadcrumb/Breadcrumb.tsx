import { useLocation, useNavigate } from 'react-router-dom'

interface BreadcrumbItem {
  label: string
  path?: string
}

interface BreadcrumbProps {
  items: BreadcrumbItem[]
  separator?: string
  className?: string
}

const defaultSeparator = '/'

export default function Breadcrumb({
  items,
  separator = defaultSeparator,
  className,
}: BreadcrumbProps) {
  const navigate = useNavigate()
  const location = useLocation()

  const isActive = (path?: string): boolean => {
    if (!path) return false
    return location.pathname === path
  }

  const handleNavigate = (path: string | undefined): void => {
    if (path !== undefined) {
      void navigate(path)
    }
  }

  return (
    <nav
      className={`flex items-center gap-1 text-sm text-gray-500 ${className ?? ''}`}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        const active = isActive(item.path)

        return (
          <div key={item.label}>
            {item.path && !isLast ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  handleNavigate(item.path)
                }}
                className={`flex items-center gap-1 ${active ? 'text-primary-600 font-semibold' : 'text-gray-600 hover:text-primary-600'} transition-colors`}
              >
                {item.label}
              </button>
            ) : (
              <span
                className={`font-medium ${active ? 'text-gray-900' : 'text-gray-600'}`}
              >
                {item.label}
              </span>
            )}
            {!isLast && <span className="mx-1">{separator}</span>}
          </div>
        )
      })}
    </nav>
  )
}
