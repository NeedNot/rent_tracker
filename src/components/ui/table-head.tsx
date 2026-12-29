import type { ReactNode } from 'react'

type TableHeadProps = {
  children: ReactNode
}

export default function TableHead({ children }: TableHeadProps) {
  return (
    <div className="border-strong type-caption-strong text-secondary flex border-b-2 pb-2">
      {children}
    </div>
  )
}
