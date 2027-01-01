import type { Lease } from '../../../../worker/api/schemas/leases'
import {
  addDays,
  addMonths,
  monthsBetween,
  progressBetween,
} from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import { ordinal } from '../../../utils/ordinal'
import { firstMonthOf, lastMonthOf, type LeaseTerms } from './lease-months'

export type TimelineItem =
  | { type: 'date'; date: string; label: string }
  | {
      type: 'lease'
      id: string
      rentCents: number
      note: string
      // how much of it is over, 0 to 1
      progress: number
      current: boolean
      to: string
    }
  | { type: 'gap'; note: string; to: string }
  | { type: 'openEnd'; to: string }

const isCurrent = ({ firstDay, lastDay }: LeaseTerms, today: string) =>
  firstDay <= today && (!lastDay || lastDay >= today)

const progress = (lease: LeaseTerms, today: string) => {
  if (lease.lastDay)
    return progressBetween(lease.firstDay, lease.lastDay, today)
  // without an end there is no telling how far along it is
  return lease.firstDay <= today ? 0.5 : 0
}

const leaseNote = (lease: LeaseTerms, today: string) => {
  const due = `Due the ${ordinal(lease.dueDay)}`
  const last = lastMonthOf(lease)
  if (!last || !isCurrent(lease, today)) return due
  const left = monthsBetween(addMonths(today.slice(0, 7), 1), last).length
  return left > 0
    ? `${due}, ${formatCount(left, 'month')} left`
    : `${due}, no months left`
}

// the months without rent between two leases, newest last
const gapItem = (
  older: LeaseTerms,
  newer: LeaseTerms,
  today: string,
  editPath: string,
): TimelineItem[] => {
  const last = lastMonthOf(older)
  if (!last) return []
  const months = monthsBetween(
    addMonths(last, 1),
    addMonths(firstMonthOf(newer), -1),
  )
  const [first] = months
  if (!first) return []
  const charged = first > today.slice(0, 7) ? 'will be' : 'was'
  return [
    {
      type: 'gap',
      note: `${formatCount(months.length, 'month')}, nothing ${charged} charged`,
      to: `${editPath}?add=${first}`,
    },
  ]
}

// every lease and what is between them, newest first
export const leaseTimeline = (
  leases: Lease[],
  today: string,
  editPath: string,
): TimelineItem[] =>
  leases
    .toSorted((a, b) => b.firstDay.localeCompare(a.firstDay))
    .flatMap((lease, i, all) => {
      const { id, rentCents, firstDay, lastDay } = lease
      const newer = all[i - 1]
      const to = `${editPath}?lease=${id}`
      const items: TimelineItem[] = newer
        ? gapItem(lease, newer, today, editPath)
        : []
      if (!lastDay) items.push({ type: 'openEnd', to })
      // a lease that goes right on into the next has one date between them
      else if (newer?.firstDay !== addDays(lastDay, 1))
        items.push({
          type: 'date',
          date: lastDay,
          label: lastDay < today ? 'Lease ended' : 'Lease ends',
        })
      items.push(
        {
          type: 'lease',
          id,
          rentCents,
          note: leaseNote(lease, today),
          progress: progress(lease, today),
          current: isCurrent(lease, today),
          to,
        },
        {
          type: 'date',
          date: firstDay,
          label: firstDay > today ? 'Lease starts' : 'Lease started',
        },
      )
      return items
    })
