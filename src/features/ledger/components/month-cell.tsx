import { Toggle } from '@base-ui/react/toggle'
import StatusMark from '../../../components/ui/status-mark'
import { cn } from '../../../lib/utils'
import { formatMonthYear, formatShortMonthYear } from '../../../utils/date'
import type { LateFeeStatus, RentMonthStatus } from '../types/rent-month'

const STATUSES = {
  paid: { word: 'Paid', mark: 'paid' },
  paidLate: { word: 'Paid late', mark: 'paid' },
  partPaid: { word: 'Part paid', mark: 'part' },
  late: { word: 'Late', mark: 'late' },
  due: { word: 'Due', mark: 'due' },
  paidAhead: { word: 'Paid ahead', mark: 'paid' },
  upcoming: { word: 'Upcoming', mark: 'upcoming' },
  noRent: { word: 'No rent', mark: 'none' },
} as const

const FEES = { due: 'Fee due', paid: 'Fee paid', waived: 'Waived' }

export type MonthCellProps = {
  month: string
  status: RentMonthStatus
  caption: string
  fee: LateFeeStatus | null
  selected: boolean
}

// goes inside a ToggleGroup, which holds the selection
export default function MonthCell({
  month,
  status,
  caption,
  fee,
  selected,
}: MonthCellProps) {
  const { word, mark } = STATUSES[status]
  const gray = status === 'upcoming' || status === 'noRent'
  return (
    <Toggle<string>
      value={month}
      aria-label={[formatMonthYear(month), word, caption, fee && FEES[fee]]
        .filter(Boolean)
        .join(', ')}
      className={cn(
        'focus-ring-inside flex min-h-23.5 min-w-0 flex-col gap-px pt-2.5 pr-1 pb-1 pl-2.5 text-left wrap-break-word max-[389px]:pl-1.5',
        selected
          ? 'press-inverse bg-inverse text-inverse'
          : cn('press-quiet bg-page', gray ? 'text-secondary' : 'text-primary'),
      )}
    >
      <span className="type-body-strong">
        {formatShortMonthYear(month).split(' ')[0]}
      </span>
      {/* into the right padding, so "Late 12th" stays on one line on a 390px phone */}
      <span
        className={cn(
          'type-caption -mr-1 flex gap-1.25',
          status === 'late' && !selected && 'text-late',
        )}
      >
        <span className="flex h-4.5 shrink-0 items-center">
          <StatusMark status={mark} plain={selected || gray} />
        </span>
        <span className="min-w-0">{caption}</span>
      </span>
      {fee && (
        <span
          className={cn(
            fee === 'due' ? 'type-caption-strong' : 'type-caption',
            !selected && (fee === 'due' ? 'text-late' : 'text-secondary'),
          )}
        >
          {FEES[fee]}
        </span>
      )}
    </Toggle>
  )
}
