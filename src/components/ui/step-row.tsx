import type { ReactNode } from 'react'
import Row from './row'

type StepRowProps = {
  number: number
  children: ReactNode
}

export default function StepRow({ number, children }: StepRowProps) {
  return (
    <Row render={<li />} className="items-start gap-3.5 pt-3 pb-2.75">
      <span className="type-body-strong w-5 shrink-0">{number}</span>
      <span className="min-w-0 flex-1 wrap-anywhere">{children}</span>
    </Row>
  )
}
