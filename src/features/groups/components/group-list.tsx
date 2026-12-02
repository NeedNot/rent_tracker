import type { ReactNode } from 'react'

type GroupListProps = {
  children: ReactNode
}

export default function GroupList({ children }: GroupListProps) {
  return (
    <section aria-label="Groups" className="flex flex-col gap-2">
      <h2 className="text-ink-muted mx-1 text-xs font-semibold tracking-[0.8px] uppercase">
        Groups
      </h2>
      <ul className="divide-line-subtle rounded-card border-line bg-surface divide-y overflow-hidden border">
        {children}
      </ul>
    </section>
  )
}
