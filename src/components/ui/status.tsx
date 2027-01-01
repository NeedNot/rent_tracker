import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../lib/utils'
import StatusMark from './status-mark'

type StatusProps = {
  status: ComponentProps<typeof StatusMark>['status']
  children: ReactNode
}

export default function Status({ status, children }: StatusProps) {
  const isProblem = status === 'late' || status === 'bounced'
  return (
    <p
      className={cn(
        'type-caption flex gap-1.25',
        isProblem ? 'text-late' : 'text-secondary',
      )}
    >
      {/* as tall as a line of text, so the mark stays on the first one */}
      <span className="flex h-4.5 shrink-0 items-center">
        <StatusMark status={status} plain={status === 'none'} />
      </span>
      <span className="min-w-0 wrap-break-word">{children}</span>
    </p>
  )
}
