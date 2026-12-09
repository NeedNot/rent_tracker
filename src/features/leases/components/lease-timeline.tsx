import { useId, type ReactNode } from 'react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import { formatCents } from '../../../utils/currency'
import {
  addDays,
  formatDate,
  progressBetween,
  today,
} from '../../../utils/date'
import { ordinal } from '../../../utils/ordinal'

type LeaseTimelineProps = {
  // newest first
  leases: Lease[]
}

type Stop = {
  key: string
  // the day the stop is reached
  day: string
  content: ReactNode
}

export default function LeaseTimeline({ leases }: LeaseTimelineProps) {
  const titleId = useId()
  const date = today()
  const [newest] = leases

  const stops: Stop[] = leases.map((lease) => ({
    key: lease.id,
    day: lease.firstDay,
    content: <LeaseStop lease={lease} date={date} />,
  }))
  if (newest?.lastDay) {
    const ended = newest.lastDay < date
    stops.unshift({
      key: 'end',
      day: addDays(newest.lastDay, 1),
      content: (
        <p className="text-ink-muted text-sm leading-6">
          {ended ? 'Ended' : 'Ends'} {formatDate(newest.lastDay)}
        </p>
      ),
    })
  }

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <h2
        id={titleId}
        className="text-ink-muted px-1 text-xs font-semibold tracking-[0.8px] uppercase"
      >
        History
      </h2>
      <div className="rounded-card border-line bg-surface border p-4 tabular-nums">
        {stops.length === 0 ? (
          <p className="text-ink-muted">No leases yet.</p>
        ) : (
          <ol>
            {stops.map((stop, index) => {
              const older = stops[index + 1]
              return (
                <li
                  key={stop.key}
                  className="grid grid-cols-[12px_1fr] gap-x-3"
                >
                  <Rail
                    reached={stop.day <= date}
                    progress={
                      older
                        ? progressBetween(older.day, stop.day, date)
                        : undefined
                    }
                  />
                  <div className={older ? 'pb-5' : ''}>{stop.content}</div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </section>
  )
}

// time runs upward, so the line below a stop fills from the older stop up toward it
function Rail({
  reached,
  progress,
}: {
  reached: boolean
  progress: number | undefined
}) {
  return (
    <div aria-hidden className="flex flex-col items-center">
      <span
        className={`mt-1.5 size-3 shrink-0 rounded-full border-2 ${reached ? 'border-brand bg-brand' : 'border-line bg-surface'}`}
      />
      {progress !== undefined && (
        <span className="bg-line relative my-1.5 w-0.5 flex-1 overflow-hidden rounded-full">
          <span
            className="bg-brand absolute inset-x-0 bottom-0"
            style={{ height: `${progress * 100}%` }}
          />
        </span>
      )}
    </div>
  )
}

function LeaseStop({ lease, date }: { lease: Lease; date: string }) {
  const upcoming = lease.firstDay > date
  const current = !upcoming && (lease.lastDay === null || lease.lastDay >= date)
  const range = `${formatDate(lease.firstDay)} – ${lease.lastDay ? formatDate(lease.lastDay) : 'Ongoing'}`

  return (
    <div className="flex flex-col">
      <span className="text-ink-muted text-sm leading-6">{range}</span>
      <div className="flex items-center gap-2">
        <span
          className={`leading-6 font-semibold ${current || upcoming ? '' : 'text-ink-muted'}`}
        >
          {formatCents(lease.rentCents)}
          <span className="text-ink-muted font-normal"> / month</span>
        </span>
        {current && (
          <span className="bg-success-soft text-success rounded-full px-2 py-0.5 text-xs font-semibold">
            Current
          </span>
        )}
        {upcoming && (
          <span className="bg-line-subtle text-ink-muted rounded-full px-2 py-0.5 text-xs font-semibold">
            Upcoming
          </span>
        )}
      </div>
      <span className="text-ink-muted text-sm">
        Due the {ordinal(lease.dueDay)}
      </span>
    </div>
  )
}
