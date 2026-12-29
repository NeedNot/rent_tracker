import type { ReactNode } from 'react'

type SectionHeadProps = {
  children: ReactNode
}

export default function SectionHead({ children }: SectionHeadProps) {
  return (
    <h2 className="type-title-sm flex min-h-11 items-center wrap-anywhere">
      {children}
    </h2>
  )
}
