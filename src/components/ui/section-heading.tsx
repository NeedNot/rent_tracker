import type { ReactNode } from 'react'

type SectionHeadingProps = {
  id: string
  as?: 'h2' | 'h3'
  className?: string
  children: ReactNode
}

export default function SectionHeading({
  id,
  as: Heading = 'h3',
  className = 'px-1',
  children,
}: SectionHeadingProps) {
  return (
    <Heading
      id={id}
      className={`text-ink-muted text-xs font-semibold tracking-[0.8px] uppercase ${className}`}
    >
      {children}
    </Heading>
  )
}
