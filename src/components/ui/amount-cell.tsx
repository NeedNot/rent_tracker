import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

type AmountCellProps = {
  // the column's smallest width, the same in the head, the rows and the total
  width: string
  className?: string
  children: ReactNode
}

// The padding keeps an amount that outgrows its column from touching the one
// before it.
export default function AmountCell({
  width,
  className,
  children,
}: AmountCellProps) {
  return (
    <span
      className={cn(
        'shrink-0 pl-2 text-right whitespace-nowrap',
        width,
        className,
      )}
    >
      {children}
    </span>
  )
}
