import { History, Plus, RefreshCw } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import type { Lease } from '../../../../worker/api/schemas/leases'
import { formatCents } from '../../../utils/currency'
import { formatDate } from '../../../utils/date'

const ordinalRules = new Intl.PluralRules('en-US', { type: 'ordinal' })
const ordinalSuffixes = { one: 'st', two: 'nd', few: 'rd', other: 'th' }

const formatDay = (day: number) =>
  `${day}${ordinalSuffixes[ordinalRules.select(day) as keyof typeof ordinalSuffixes]}`

type LeaseCardProps = {
  lease: Lease | null
  historyTo: string
  onChange?: () => void
}

export default function LeaseCard({
  lease,
  historyTo,
  onChange,
}: LeaseCardProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <div className="flex items-center gap-1 px-1">
        <h2
          id={titleId}
          className="text-ink-muted mr-auto text-xs font-semibold tracking-[0.8px] uppercase"
        >
          Lease
        </h2>
        <Link
          to={historyTo}
          className="text-brand focus-visible:outline-brand -my-2 flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:bg-black/5"
        >
          <History aria-hidden className="size-4" strokeWidth={2.2} />
          History
        </Link>
        <button
          type="button"
          onClick={onChange}
          aria-label={lease ? 'Change lease' : 'Add lease'}
          className="text-brand focus-visible:outline-brand -my-2 -mr-2 flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:bg-black/5"
        >
          {lease ? (
            <RefreshCw aria-hidden className="size-4" strokeWidth={2.2} />
          ) : (
            <Plus aria-hidden className="size-4" strokeWidth={2.2} />
          )}
          {lease ? 'Change' : 'Add'}
        </button>
      </div>
      <div className="rounded-card border-line bg-surface border p-4 tabular-nums">
        {lease ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-ink-muted text-[13px] font-medium">
                Current rent
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-[32px] leading-9 font-semibold tracking-[-0.5px]">
                  {formatCents(lease.rentCents)}
                </span>
                <span className="text-ink-muted text-sm">/ month</span>
              </div>
            </div>
            <dl className="border-line-subtle flex justify-between gap-3 border-t pt-3">
              <LeaseStat label="Due" value={`The ${formatDay(lease.dueDay)}`} />
              <LeaseStat label="Start" value={formatDate(lease.firstDay)} />
              <LeaseStat
                label="End"
                value={lease.lastDay ? formatDate(lease.lastDay) : 'Ongoing'}
              />
            </dl>
          </div>
        ) : (
          <p className="text-ink-muted">No current lease.</p>
        )}
      </div>
    </section>
  )
}

function LeaseStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-ink-muted text-xs">{label}</dt>
      <dd className="font-semibold whitespace-nowrap">{value}</dd>
    </div>
  )
}
