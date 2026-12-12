import type { ReactNode } from 'react'

type SectionHeadingProps = {
  id: string
  children: ReactNode
}

export default function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <h3
      id={id}
      className="text-ink-muted px-1 text-xs font-semibold tracking-[0.8px] uppercase"
    >
      {children}
    </h3>
  )
}
