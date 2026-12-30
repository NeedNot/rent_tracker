import type { ReactNode } from 'react'

type StatGridProps = {
  // Stats, two to a row
  children: ReactNode
}

export default function StatGrid({ children }: StatGridProps) {
  return (
    // each rule takes its 1px from the padding next to it; pr-2 keeps long amounts off the divider
    <dl className="border-strong *:border-subtle grid grid-cols-2 gap-x-3.5 border-t-2 *:pr-2 *:even:-ml-3.5 *:even:border-l *:even:pl-3.25 *:nth-last-[n+3]:border-b *:nth-last-[n+3]:pb-2.75">
      {children}
    </dl>
  )
}
