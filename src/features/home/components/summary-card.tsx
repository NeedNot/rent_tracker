import Card from '../../../components/ui/card'
import { formatCents } from '../../../utils/currency'
import { formatCount } from '../../../utils/format-count'

type SummaryCardProps = {
  outstandingCents: number
  numberLate: number
  groupCount: number
}

export default function SummaryCard({
  outstandingCents,
  numberLate,
  groupCount,
}: SummaryCardProps) {
  return (
    <Card
      render={<section />}
      variant="heroInk"
      aria-label="Outstanding across all groups"
      className="flex flex-col gap-3.5 p-5 tabular-nums"
    >
      <div className="flex gap-3.5">
        <span className="text-on-ink-muted text-[13px] font-medium">
          Outstanding across {formatCount(groupCount, 'group')}
        </span>
        <span className="text-danger-on-ink ml-auto font-semibold">
          {numberLate} late
        </span>
      </div>
      <span className="font-display text-[44px] leading-12 font-semibold tracking-[-1px]">
        {formatCents(outstandingCents)}
      </span>
    </Card>
  )
}
