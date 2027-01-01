import { PlusIcon } from '@phosphor-icons/react'
import { cn } from '../../../lib/utils'
import { formatShortMonthYear } from '../../../utils/date'
import { leaseColors } from '../types/lease-color'
import {
  followsLease,
  gridPieces,
  leaseName,
  monthNotes,
  type GridLease,
} from '../types/lease-grid'
import LeaseGridArea from './lease-grid-area'

export type LeaseGridRowProps = {
  // six of them
  months: string[]
  // the leases around this year
  leases: GridLease[]
  selected: number | null
  thisMonth: string
  // where the "+" before the first lease goes, if that is this year
  addMonth: string | null
}

const colSpans = [
  'col-span-1',
  'col-span-2',
  'col-span-3',
  'col-span-4',
  'col-span-5',
  'col-span-6',
]

// the names lie over the areas, so an outline or a gap never moves them out of their columns
export default function LeaseGridRow({
  months,
  leases,
  selected,
  thisMonth,
  addMonth,
}: LeaseGridRowProps) {
  const pieces = gridPieces(months, leases)
  const notes = monthNotes(months, leases, thisMonth)
  const canAdd = (month: string) =>
    month === addMonth || followsLease(month, leases)

  return (
    <div className="relative grid h-11 grid-cols-6">
      {pieces.map(({ lease, months: own }) => {
        const gap = own.at(-1) !== months.at(-1) && 'mr-0.5'
        if (!lease)
          return own.map((month, i) => (
            <LeaseGridArea
              key={month}
              label={
                canAdd(month)
                  ? `Add a lease from ${formatShortMonthYear(month)}`
                  : undefined
              }
              data-month={month}
              className={cn(
                'border-control border-y',
                i === 0 && 'border-l',
                i === own.length - 1 && cn('border-r', gap),
              )}
            />
          ))
        const starts = lease.firstMonth === own[0]
        const ends = lease.lastMonth === own.at(-1)
        const isSelected = lease.key === selected
        return (
          <LeaseGridArea
            key={own[0]}
            label={starts ? leaseName(lease) : undefined}
            pressed={isSelected}
            data-lease={lease.key}
            className={cn(
              leaseColors[lease.color],
              colSpans[own.length - 1],
              gap,
              isSelected &&
                cn(
                  'border-strong border-y-3',
                  starts && 'border-l-3',
                  ends && 'border-r-3',
                ),
            )}
          />
        )
      })}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid grid-cols-6 select-none"
      >
        {pieces.flatMap(({ lease, months: own }) =>
          own.map((month) => {
            const note = notes[months.indexOf(month)]
            return (
              <div
                key={month}
                className="min-w-0 pt-1 pl-1.5 whitespace-nowrap"
              >
                <div
                  className={
                    lease
                      ? 'type-caption-strong'
                      : 'type-caption text-secondary'
                  }
                >
                  {formatShortMonthYear(month).split(' ')[0]}
                </div>
                {!lease && canAdd(month) ? (
                  <PlusIcon
                    weight="bold"
                    className="text-action mt-px size-4"
                  />
                ) : (
                  note && (
                    <div
                      className={cn(
                        'type-caption',
                        note.tight &&
                          (note.text.length > 6
                            ? 'max-[429px]:font-stretch-75% max-[389px]:tracking-[-0.02em] max-[389px]:font-stretch-[62%]'
                            : 'max-[389px]:font-stretch-[70%]'),
                        note.tight && lease?.key === selected && '-ml-0.5',
                      )}
                    >
                      {note.text}
                    </div>
                  )
                )}
              </div>
            )
          }),
        )}
      </div>
    </div>
  )
}
