import { Banknote, Clock, House, Receipt, type LucideIcon } from 'lucide-react'
import type { Ledger } from '../../../../worker/api/schemas/ledger'
import Item, {
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '../../../components/ui/item'
import { formatCents } from '../../../utils/currency'
import { formatMonth, formatMonthDay } from '../../../utils/date'

const typeStyles: Record<
  Ledger['type'],
  { icon: LucideIcon; circle: string; amount: string }
> = {
  rent: { icon: House, circle: 'bg-line-subtle text-ink', amount: 'text-ink' },
  lateFee: {
    icon: Clock,
    circle: 'bg-warning-soft text-warning',
    amount: 'text-ink',
  },
  custom: { icon: Receipt, circle: 'bg-canvas text-ink', amount: 'text-ink' },
  payment: {
    icon: Banknote,
    circle: 'bg-success-soft text-success',
    amount: 'text-success',
  },
}

const title = (row: Ledger) => {
  const month = row.month ? formatMonth(row.month) : ''
  if (row.type === 'rent') return `${month} rent`
  if (row.type === 'lateFee') return `Late fee · ${month}`
  if (row.type === 'custom') return row.note ?? 'Charge'
  return 'Payment'
}

const meta = (row: Ledger) => {
  const date = formatMonthDay(row.date)
  if (row.type === 'rent') return `Due ${date}`
  if (row.type === 'lateFee') return `Added ${date}`
  if (row.type === 'payment' && row.note) return `${date} · ${row.note}`
  return date
}

const balanceAfter = (cents: number | null) => {
  if (cents === null) return null
  if (cents > 0) return `Owes ${formatCents(cents)}`
  if (cents < 0) return `Credit ${formatCents(-cents)}`
  return 'Settled'
}

export default function LedgerRow({ row }: { row: Ledger }) {
  const { icon: Icon, circle, amount } = typeStyles[row.type]

  return (
    <Item render={<li />} className="items-start! py-3.5! tabular-nums">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${circle}`}
      >
        <Icon aria-hidden className="size-4.5" />
      </span>
      <ItemContent>
        <ItemTitle>{title(row)}</ItemTitle>
        <ItemDescription>{meta(row)}</ItemDescription>
      </ItemContent>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <span className={`font-semibold ${amount}`}>
          {formatCents(row.amountCents)}
        </span>
        <ItemDescription>{balanceAfter(row.balanceAfterCents)}</ItemDescription>
      </div>
    </Item>
  )
}
