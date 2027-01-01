import { CaretRightIcon, PlusIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { cn } from '../../../lib/utils'
import { formatCents } from '../../../utils/currency'
import { formatDate } from '../../../utils/date'
import type { TimelineItem } from '../types/lease-timeline'

type LeaseTimelineProps = {
  // newest first
  items: TimelineItem[]
}

const ADD = {
  gap: { title: 'No lease', action: 'Add a lease' },
  openEnd: { title: 'No end date', action: 'Add an end date' },
}

const OPEN_END_NOTE = 'Rent is due every month until you add one'

// round fits whole dots when a taller row stretches the line
const DOTS =
  'w-1 flex-1 bg-size-[4px_8px] bg-repeat-round from-current from-50% to-transparent to-50%'

export default function LeaseTimeline({ items }: LeaseTimelineProps) {
  return (
    <ol>
      {items.map((item, i) => {
        if (item.type === 'date')
          return (
            <li key={i} className="flex items-center gap-4 pl-1.5">
              <span aria-hidden className="bg-inverse size-3 shrink-0" />
              <p className="type-caption text-secondary flex min-w-0 flex-wrap gap-x-1.5">
                <span className="type-caption-strong text-primary">
                  {formatDate(item.date)}
                </span>{' '}
                {item.label}
              </p>
            </li>
          )

        const isLease = item.type === 'lease'
        const title = isLease
          ? `${formatCents(item.rentCents)} a month`
          : ADD[item.type].title
        const note = item.type === 'openEnd' ? OPEN_END_NOTE : item.note

        return (
          <li key={i}>
            <Link
              to={item.to}
              preventScrollReset
              aria-label={
                isLease
                  ? `${title}, ${note}`
                  : `${ADD[item.type].action}: ${title}, ${note}`
              }
              className={cn(
                'press-quiet focus-ring-inside flex items-center gap-2.5 [--press-inset:0_-16px]',
                isLease && item.current ? 'min-h-24' : 'min-h-17',
                item.type === 'openEnd' && 'min-h-15',
              )}
            >
              <span
                aria-hidden
                className="flex w-6 shrink-0 flex-col items-center self-stretch"
              >
                {isLease ? (
                  <span className="relative my-1 w-1 flex-1 bg-(--border-color-subtle)">
                    <span
                      className="bg-action absolute inset-x-0 bottom-0"
                      style={{ height: `${item.progress * 100}%` }}
                    />
                  </span>
                ) : (
                  <>
                    <span
                      className={cn(
                        'text-action mt-1.5 bg-linear-to-b',
                        DOTS,
                        item.type === 'openEnd' && 'mt-0.5 bg-none',
                      )}
                    />
                    {/* a shadow, because browsers round a 1.5px border down to 1px */}
                    <span className="text-action flex size-6 shrink-0 items-center justify-center shadow-[inset_0_0_0_1.5px_var(--border-color-action)]">
                      <PlusIcon weight="bold" size={16} />
                    </span>
                    <span
                      className={cn(
                        'text-action mb-1.5 bg-linear-to-t',
                        DOTS,
                        item.type === 'openEnd' && 'text-secondary mb-0.5',
                      )}
                    />
                  </>
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col py-2 wrap-anywhere">
                <span className="type-body-strong">{title}</span>
                <span className="type-caption text-secondary">{note}</span>
              </span>
              {isLease && (
                <CaretRightIcon weight="bold" size={24} className="shrink-0" />
              )}
            </Link>
          </li>
        )
      })}
    </ol>
  )
}
