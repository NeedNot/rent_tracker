import {
  Ban,
  Banknote,
  CircleX,
  Clock,
  House,
  Receipt,
  type LucideIcon,
} from 'lucide-react'
import type { ReactElement } from 'react'
import type { Ledger } from '../../../../worker/api/schemas/ledger'
import Badge from '../../../components/ui/badge'
import Item, {
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '../../../components/ui/item'
import { formatBalance, formatCents } from '../../../utils/currency'
import { formatMonth, formatMonthDay } from '../../../utils/date'

type RowStyle = { icon: LucideIcon; circle: string; amount: string }

const typeStyles: Record<Ledger['type'], RowStyle> = {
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

const voidStyles = {
  cancelled: {
    label: 'Cancelled',
    badge: 'neutral',
    icon: CircleX,
    circle: 'bg-line-subtle text-ink-muted',
  },
  bounced: {
    label: 'Bounced',
    badge: 'danger',
    icon: Ban,
    circle: 'bg-danger-soft text-danger',
  },
} as const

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

type LedgerRowProps = {
  row: Ledger
  // replaces the date line
  description?: string
  // makes the whole row tappable, e.g. a sheet trigger
  trigger?: ReactElement
}

export default function LedgerRow({
  row,
  description,
  trigger,
}: LedgerRowProps) {
  const voided = row.status === 'active' ? null : voidStyles[row.status]
  const {
    icon: Icon,
    circle,
    amount,
  } = voided
    ? { ...voided, amount: 'text-ink-muted line-through' }
    : typeStyles[row.type]
  // a cancelled entry no longer counts toward the balance
  const balanceCents = row.status === 'cancelled' ? null : row.balanceAfterCents

  const content = (
    <>
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${circle}`}
      >
        <Icon aria-hidden className="size-4.5" />
      </span>
      <ItemContent>
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <ItemTitle className={voided ? 'text-ink-muted line-through' : ''}>
            {title(row)}
          </ItemTitle>
          {voided && (
            <Badge variant={voided.badge}>
              <voided.icon aria-hidden />
              {voided.label}
            </Badge>
          )}
        </div>
        <ItemDescription>{description ?? meta(row)}</ItemDescription>
      </ItemContent>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <span className={`font-semibold ${amount}`}>
          {formatCents(row.amountCents)}
        </span>
        {balanceCents !== null && (
          <ItemDescription>{formatBalance(balanceCents)}</ItemDescription>
        )}
      </div>
    </>
  )
  const className = 'items-start! py-3.5! tabular-nums'

  if (!trigger)
    return (
      <Item render={<li />} className={className}>
        {content}
      </Item>
    )

  return (
    <li>
      <Item render={trigger} className={className}>
        {content}
      </Item>
    </li>
  )
}
