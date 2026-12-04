import { useState } from 'react'

import type { HTMLAttributes, ReactNode } from 'react'

type AlertType = 'success' | 'danger' | 'warning' | 'info'

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  type?: AlertType
  dismissible?: boolean
  title?: string
  icon?: ReactNode
}

const typeConfig = {
  success: {
    bgClass: 'bg-success-50',
    borderClass: 'border-success-200',
    textClass: 'text-success-800',
    titleClass: 'text-success-900',
  },
  danger: {
    bgClass: 'bg-danger-50',
    borderClass: 'border-danger-200',
    textClass: 'text-danger-800',
    titleClass: 'text-danger-900',
  },
  warning: {
    bgClass: 'bg-warning-50',
    borderClass: 'border-warning-200',
    textClass: 'text-warning-800',
    titleClass: 'text-warning-900',
  },
  info: {
    bgClass: 'bg-primary-50',
    borderClass: 'border-primary-200',
    textClass: 'text-primary-800',
    titleClass: 'text-primary-900',
  },
}

export default function Alert({
  children,
  type = 'info',
  dismissible = false,
  title,
  icon,
  className = '',
  ...props
}: AlertProps) {
  const [isVisible, setIsVisible] = useState(true)

  if (!isVisible) return null

  const config = typeConfig[type]

  return (
    <div
      className={`
        rounded-lg border ${config.bgClass} ${config.borderClass} ${config.textClass} px-4 py-4
        ${className}
      `.trim()}
      {...props}
    >
      <div className="flex gap-3">
        {icon && <div className="flex-shrink-0">{icon}</div>}
        <div className="flex-1">
          {title && (
            <h3 className={`font-semibold ${config.titleClass}`}>{title}</h3>
          )}
          <div className={title ? 'mt-1 text-sm' : ''}>{children}</div>
        </div>
        {dismissible && (
          <button
            onClick={() => {
              setIsVisible(false)
            }}
            className="flex-shrink-0 text-gray-400 transition-colors hover:text-gray-600"
            type="button"
          >
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}
