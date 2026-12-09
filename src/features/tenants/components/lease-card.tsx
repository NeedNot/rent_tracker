import { ChevronRight, Plus } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import type { Lease } from '../../../../worker/api/schemas/leases'
import { formatCents } from '../../../utils/currency'
import { formatDate } from '../../../utils/date'
import { ordinal } from '../../../utils/ordinal'

type LeaseCardProps = {
  lease: Lease | null
  nextLease: Lease | null
  manageTo: string
  onAdd: () => void
}

export default function LeaseCard({
  lease,
  nextLease,
  manageTo,
  onAdd,
}: LeaseCardProps) {
  const titleId = useId()
  const hasLease = Boolean(lease || nextLease)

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
          to={manageTo}
          aria-label="Manage leases"
          className={`text-brand focus-visible:outline-brand -my-2 flex h-10 items-center gap-1 rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:bg-black/5 ${hasLease ? '-mr-2' : ''}`}
        >
          Manage
          <ChevronRight
            aria-hidden
            className="-mx-0.5 size-4"
            strokeWidth={2.4}
          />
        </Link>
        {!hasLease && (
          <button
            type="button"
            onClick={onAdd}
            aria-label="Add lease"
            className="text-brand focus-visible:outline-brand -my-2 -mr-2 flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:bg-black/5"
          >
            <Plus aria-hidden className="size-4" strokeWidth={2.2} />
            Add
          </button>
        )}
      </div>
      <div className="rounded-card border-line bg-surface flex flex-col gap-3 border p-4 tabular-nums">
        {lease ? (
          <>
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
              {nextLease && <UpcomingLease lease={nextLease} />}
            </div>
            <dl className="border-line-subtle flex justify-between gap-3 border-t pt-3">
              <LeaseStat label="Due" value={`The ${ordinal(lease.dueDay)}`} />
              <LeaseStat label="Since" value={formatDate(lease.firstDay)} />
              <LeaseStat
                label="Until"
                value={lease.lastDay ? formatDate(lease.lastDay) : 'Ongoing'}
              />
            </dl>
          </>
        ) : (
          <>
            <p className="text-ink-muted">No current lease.</p>
            {nextLease && <UpcomingLease lease={nextLease} />}
          </>
        )}
      </div>
    </section>
  )
}

function UpcomingLease({ lease }: { lease: Lease }) {
  return (
    <p className="text-ink-muted text-sm">
      New rent{' '}
      <span className="text-ink font-semibold">
        {formatCents(lease.rentCents)}
      </span>{' '}
      from {formatDate(lease.firstDay)}
    </p>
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
