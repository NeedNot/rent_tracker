import AmountCell from '../../../components/ui/amount-cell'
import { cn } from '../../../lib/utils'
import { formatCents } from '../../../utils/currency'
import { owedWidth, paidWidth } from './tenant-columns'

type TotalRowProps = {
  label: string
  paidCents: number
  owedCents: number
}

export default function TotalRow({
  label,
  paidCents,
  owedCents,
}: TotalRowProps) {
  const paid = formatCents(paidCents)
  const owed = formatCents(owedCents)

  return (
    <div className="type-body-strong py-3.5">
      {/* the columns mean nothing read in order, so a screen reader gets a sentence */}
      <span className="sr-only">{`${label}, ${paid} paid, ${owed} owed`}</span>
      <span aria-hidden className="flex">
        <span className="min-w-0 flex-1 wrap-anywhere">{label}</span>
        <AmountCell width={paidWidth}>{paid}</AmountCell>
        <AmountCell
          width={owedWidth}
          className={cn(owedCents > 0 && 'text-late')}
        >
          {owed}
        </AmountCell>
      </span>
    </div>
  )
}
