import { currency } from '../../../lib/currency'

type SummaryCardProps = {
  outstanding: number
  numberLate: number
  groupCount: number
}

export default function SummaryCard({
  outstanding,
  numberLate,
  groupCount,
}: SummaryCardProps) {
  return (
    <section
      aria-label="Outstanding across all groups"
      className="rounded-hero bg-ink flex flex-col gap-3.5 p-5 text-white tabular-nums"
    >
      <div className="flex gap-3.5">
        <span className="text-on-ink-muted text-[13px] font-medium">
          Outstanding across {groupCount} groups
        </span>
        <span className="text-danger-on-ink ml-auto font-semibold">
          {numberLate} late
        </span>
      </div>
      <span className="font-display text-[44px] leading-12 font-semibold tracking-[-1px]">
        {currency.format(outstanding)}
      </span>
    </section>
  )
}
