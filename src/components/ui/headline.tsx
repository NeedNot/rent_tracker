import type { ReactNode } from 'react'
import BigAmount from './big-amount'

type HeadlineProps = {
  amount: string
  children: ReactNode
}

export default function Headline({ amount, children }: HeadlineProps) {
  return (
    <div className="flex flex-col gap-3.5">
      <BigAmount amount={amount} />
      <p className="type-body-lg wrap-anywhere">{children}</p>
    </div>
  )
}
