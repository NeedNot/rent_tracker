import type { ReactNode } from 'react'

type SectionHeadProps = {
  children: ReactNode
  // a Button or ButtonLink with variant="text"
  action?: ReactNode
}

export default function SectionHead({ children, action }: SectionHeadProps) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4">
      <h2 className="type-title-sm min-w-0 wrap-anywhere">{children}</h2>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
