import type { ReactNode } from 'react'

type HeadlineProps = {
  amount: string
  children: ReactNode
}

// character widths in the Display type, in em, rounded up
const characterWidth = (character: string) => {
  if (/[.,]/.test(character)) return 0.19
  if (/[$17]/.test(character)) return 0.36
  if (character === '−') return 0.49
  return 0.41
}

const displayWidth = (amount: string) =>
  [...amount].reduce((sum, character) => sum + characterWidth(character), 0)

export default function Headline({ amount, children }: HeadlineProps) {
  return (
    <div className="@container flex flex-col gap-3.5">
      <p
        className="type-display whitespace-nowrap"
        // an amount too long for the page shrinks until it fits
        style={{
          fontSize: `min(104px, ${100 / displayWidth(amount)}cqw)`,
        }}
      >
        {amount}
      </p>
      <p className="type-body-lg wrap-anywhere">{children}</p>
    </div>
  )
}
