import AmountCell from '../../../components/ui/amount-cell'
import Row from '../../../components/ui/row'
import StatusMark from '../../../components/ui/status-mark'
import { cn } from '../../../lib/utils'
import { formatCents } from '../../../utils/currency'
import { formatDay } from '../../../utils/date'
import { amountWidth, balanceWidth, dateWidth } from './ledger-columns'

type LedgerRowProps = {
  kind: 'charge' | 'payment'
  status: 'active' | 'cancelled' | 'bounced'
  date: string
  today: string
  entry: string
  note?: string
  amountCents: number
  // negative is credit
  balanceCents?: number
  onClick: () => void
}

export default function LedgerRow({
  kind,
  status,
  date,
  today,
  entry,
  note,
  amountCents,
  balanceCents,
  onClick,
}: LedgerRowProps) {
  const day = formatDay(date, today)
  const amount = formatCents(kind === 'payment' ? -amountCents : amountCents)
  const balance = status === 'active' ? balanceCents : undefined
  const sentence = [
    day,
    entry,
    // a note says it already
    !note && status !== 'active' && status,
    `${kind} of ${formatCents(amountCents)}`,
    note,
    balance !== undefined &&
      (balance < 0
        ? `balance ${formatCents(-balance)} credit`
        : `balance ${formatCents(balance)}`),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <Row
      pressable
      render={<button type="button" />}
      onClick={onClick}
      className="min-h-12.25 py-2.25"
    >
      {/* the columns mean nothing read in order, so a screen reader gets a sentence */}
      <span className="sr-only">{sentence}</span>
      {/* one line of columns, or on a narrow phone the date and balance below */}
      <span
        aria-hidden
        className="xs:flex grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center"
      >
        {/* the no-break space leaves the year as the only thing that can wrap */}
        <span
          className={cn(
            'type-caption text-secondary max-xs:col-start-1 max-xs:row-start-2 shrink-0',
            dateWidth,
          )}
        >
          {day.replace(' ', '\u00a0')}
        </span>
        <span className="xs:flex xs:min-w-0 xs:flex-1 xs:flex-col contents wrap-break-word">
          <span className="max-xs:col-start-1 max-xs:row-start-1 flex min-w-0 gap-1.5">
            {status === 'bounced' && (
              <span className="flex h-5.5 items-center">
                <StatusMark status="bounced" />
              </span>
            )}
            <span
              className={cn(
                'min-w-0',
                status === 'cancelled' && 'type-body-struck text-secondary',
              )}
            >
              {entry}
            </span>
          </span>
          {note && (
            <span
              className={cn(
                'type-caption max-xs:row-start-3 col-span-2 min-w-0',
                status === 'bounced' ? 'text-late' : 'text-secondary',
              )}
            >
              {note}
            </span>
          )}
        </span>
        <AmountCell
          width={amountWidth}
          className={cn(
            'max-xs:col-start-2 max-xs:row-start-1',
            status === 'cancelled' ? 'type-body-struck' : 'type-body-strong',
            status !== 'active'
              ? 'text-secondary'
              : kind === 'payment' && 'text-payment',
          )}
        >
          {amount}
        </AmountCell>
        <AmountCell
          width={balanceWidth}
          className="type-caption max-xs:col-start-2 max-xs:row-start-2"
        >
          {balance !== undefined && (
            <>
              <span className="text-secondary xs:hidden mr-1.5">Balance</span>
              {formatCents(balance)}
            </>
          )}
        </AmountCell>
      </span>
    </Row>
  )
}
