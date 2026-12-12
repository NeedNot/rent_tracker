import { ChevronRight, Plus, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import CardSection from '../../../components/ui/card-section'
import { formatCents } from '../../../utils/currency'
import { addDays, formatDate, progressBetween } from '../../../utils/date'
import { ordinal } from '../../../utils/ordinal'
import { gapBetween, slotBefore, type LeaseSlot } from '../types/lease-slot'
import Card, { CardContent } from '../../../components/ui/card'

type LeaseTimelineProps = {
  // newest first
  leases: Lease[]
  // the group's date, which decides the current lease
  today: string
  onFill: (slot: LeaseSlot) => void
  onEdit: (lease: Lease) => void
}

type Marker = 'reached' | 'pending' | 'gap'

type Stop = {
  key: string
  // the day the stop is reached
  day: string
  marker?: Marker
  content: ReactNode
}

export default function LeaseTimeline({
  leases,
  today: date,
  onFill,
  onEdit,
}: LeaseTimelineProps) {
  const [newest] = leases
  const oldest = leases.at(-1)

  const stops: Stop[] = leases.flatMap((lease, index) => {
    const leaseStop = {
      key: lease.id,
      day: lease.firstDay,
      content: (
        <LeaseStop lease={lease} date={date} onEdit={() => onEdit(lease)} />
      ),
    }
    const older = leases[index + 1]
    const gap = older && gapBetween(older, lease)
    if (!gap) return [leaseStop]
    return [
      leaseStop,
      {
        key: `gap-${lease.id}`,
        day: gap.firstDay,
        marker: 'gap' as const,
        content: (
          <GapStop
            firstDay={gap.firstDay}
            lastDay={gap.lastDay}
            onFill={() => onFill(gap)}
          />
        ),
      },
    ]
  })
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
    <CardSection title="History">
      <Card>
        <CardContent className="tabular-nums">
          {!oldest ? (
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
                      marker={
                        stop.marker ??
                        (stop.day <= date ? 'reached' : 'pending')
                      }
                      progress={
                        older
                          ? progressBetween(older.day, stop.day, date)
                          : null
                      }
                    />
                    <div className="pb-5">{stop.content}</div>
                  </li>
                )
              })}
              <li>
                <button
                  type="button"
                  onClick={() => onFill(slotBefore(oldest))}
                  className="text-brand focus-visible:outline-brand -m-2 grid grid-cols-[12px_1fr] items-center gap-x-3 rounded-xl p-2 text-sm font-semibold focus-visible:outline-2 active:bg-black/5"
                >
                  <span
                    aria-hidden
                    className="border-brand -mx-1.5 flex size-6 items-center justify-center rounded-full border-2 border-dashed"
                  >
                    <Plus className="size-3.5" strokeWidth={2.6} />
                  </span>
                  Add earlier lease
                </button>
              </li>
            </ol>
          )}
        </CardContent>
      </Card>
    </CardSection>
  )
}

const markerClassNames: Record<Marker, string> = {
  reached: 'border-brand bg-brand',
  pending: 'border-line bg-surface',
  gap: 'border-warning-dot bg-surface',
}

// time runs upward, so the line below a stop fills from the older stop up toward it; the oldest stop gets a dashed line to the add button
function Rail({
  marker,
  progress,
}: {
  marker: Marker
  progress: number | null
}) {
  return (
    <div aria-hidden className="flex flex-col items-center">
      <span
        className={`mt-1.5 size-3 shrink-0 rounded-full border-2 ${markerClassNames[marker]}`}
      />
      {progress === null ? (
        <span className="border-line my-1.5 flex-1 border-l-2 border-dashed" />
      ) : (
        <span className="bg-line relative mt-1.5 w-0.5 flex-1 overflow-hidden rounded-full">
          <span
            className="bg-brand absolute inset-x-0 bottom-0"
            style={{ height: `${progress * 100}%` }}
          />
        </span>
      )}
    </div>
  )
}

function LeaseStop({
  lease,
  date,
  onEdit,
}: {
  lease: Lease
  date: string
  onEdit: () => void
}) {
  const upcoming = lease.firstDay > date
  const current = !upcoming && (lease.lastDay === null || lease.lastDay >= date)
  const range = `${formatDate(lease.firstDay)} – ${lease.lastDay ? formatDate(lease.lastDay) : 'Ongoing'}`

  return (
    <button
      type="button"
      onClick={onEdit}
      aria-label={`Edit lease ${range}`}
      className="focus-visible:outline-brand -m-2 flex w-[calc(100%+1rem)] items-center gap-2 rounded-xl p-2 text-left focus-visible:outline-2 active:bg-black/5"
    >
      <div className="flex min-w-0 flex-1 flex-col">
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
      <ChevronRight
        aria-hidden
        className="text-ink-muted size-5 shrink-0"
        strokeWidth={2.2}
      />
    </button>
  )
}

function GapStop({
  firstDay,
  lastDay,
  onFill,
}: {
  firstDay: string
  lastDay: string
  onFill: () => void
}) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <span className="text-warning text-sm leading-6 font-medium">
        No lease {formatDate(firstDay)} – {formatDate(lastDay)}
      </span>
      <button
        type="button"
        onClick={onFill}
        className="bg-warning-soft text-warning focus-visible:outline-warning flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:brightness-95"
      >
        <TriangleAlert aria-hidden className="size-4" strokeWidth={2.2} />
        Fill gap?
      </button>
    </div>
  )
}
