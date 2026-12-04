import type { HTMLAttributes, ReactNode } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  header?: ReactNode
  footer?: ReactNode
  bordered?: boolean
  shadow?: 'none' | 'sm' | 'md' | 'lg'
  hoverable?: boolean
}

const shadowClasses = {
  none: '',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
}

export default function Card({
  children,
  header,
  footer,
  bordered = true,
  shadow = 'md',
  hoverable = false,
  className = '',
  ...props
}: CardProps) {
  const baseClasses = 'bg-white rounded-lg overflow-hidden'
  const borderClass = bordered ? 'border border-gray-200' : ''
  const shadowClass = shadowClasses[shadow]
  const hoverClass = hoverable
    ? 'transition-shadow duration-200 hover:shadow-lg cursor-pointer'
    : ''

  const combinedClasses =
    `${baseClasses} ${borderClass} ${shadowClass} ${hoverClass} ${className}`.trim()

  return (
    <div className={combinedClasses} {...props}>
      {header && (
        <div className="border-b border-gray-200 px-6 py-4">{header}</div>
      )}
      <div className="px-6 py-4">{children}</div>
      {footer && (
        <div className="border-t border-gray-200 px-6 py-4">{footer}</div>
      )}
    </div>
  )
}
