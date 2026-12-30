import { cn } from '../../lib/utils'

type BigAmountProps = {
  amount: string
  late?: boolean
  // a word after it, like "credit" or "a month"
  suffix?: string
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

export default function BigAmount({ amount, late, suffix }: BigAmountProps) {
  return (
    <div className="@container">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span
          className={cn('type-display whitespace-nowrap', late && 'text-late')}
          // an amount too long for the page shrinks until it fits
          style={{
            fontSize: `min(104px, ${100 / displayWidth(amount)}cqw)`,
          }}
        >
          {amount}
        </span>
        {suffix && <span className="type-title-md">{suffix}</span>}
      </p>
    </div>
  )
}
