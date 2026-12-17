import type { ReactNode } from 'react'

export interface StatusBadgeProps {
  children: ReactNode
  className?: string
  size?: 'compact' | 'regular'
}

const sizeClasses = {
  compact: 'inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset',
  regular: 'inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
}

function StatusBadge({ children, className = '', size = 'compact' }: StatusBadgeProps) {
  return (
    <span
      className={`${sizeClasses[size]} ${className}`}
    >
      {children}
    </span>
  )
}

export default StatusBadge
