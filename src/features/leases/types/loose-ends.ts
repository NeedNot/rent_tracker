import { addDays, addMonths, daysBetween } from '../../../utils/date'
import { formatCents } from '../../../utils/currency'
import { isSame } from '../../../utils/is-same'
import { firstMonthOf, lastMonthOf, type LeaseTerms } from './lease-months'
import { dueDateIn } from './new-lease'

type Days = {
  days: number
  // in the month of rent they are part of
  ofDays: number
  rentCents: number
  // their share of the rent
  amountCents: number
}

// The tenant leaves partway through a month that is charged in full.
export type DaysLeft = Days & {
  type: 'daysLeft'
  month: string
  lastDay: string
}

// Rent is due later in the month from a new lease on, so the days before it aren't charged.
export type DaysNotCovered = Days & {
  type: 'daysNotCovered'
  firstDay: string
  lastDay: string
}

export type LooseEnd = DaysLeft | DaysNotCovered

// "11 of 31 days at $1,550"
export const shareOfMonth = ({ days, ofDays, rentCents }: LooseEnd) =>
  `${days} of ${ofDays} days at ${formatCents(rentCents)}`

const share = (days: number, ofDays: number, rentCents: number): Days => ({
  days,
  ofDays,
  rentCents,
  amountCents: Math.round((rentCents * days) / ofDays),
})

const looseEnds = (leases: LeaseTerms[]): LooseEnd[] =>
  leases
    .toSorted((a, b) => a.firstDay.localeCompare(b.firstDay))
    .flatMap((lease, i, all): LooseEnd[] => {
      const { lastDay, dueDay, rentCents } = lease
      const month = lastMonthOf(lease)
      if (!lastDay || !month || month < firstMonthOf(lease)) return []
      const nextMonth = addMonths(month, 1)
      const start = dueDateIn(month, dueDay)
      const end = dueDateIn(nextMonth, dueDay)

      const next = all[i + 1]
      if (next && firstMonthOf(next) === nextMonth) {
        const nextDue = dueDateIn(nextMonth, next.dueDay)
        const days = daysBetween(end, nextDue)
        if (days <= 0) return []
        const ofDays = daysBetween(
          end,
          dueDateIn(addMonths(nextMonth, 1), dueDay),
        )
        return [
          {
            type: 'daysNotCovered',
            firstDay: end,
            lastDay: addDays(nextDue, -1),
            ...share(days, ofDays, rentCents),
          },
        ]
      }

      const days = daysBetween(lastDay, end) - 1
      return days > 0
        ? [
            {
              type: 'daysLeft',
              month,
              lastDay,
              ...share(days, daysBetween(start, end), rentCents),
            },
          ]
        : []
    })
    .filter(({ amountCents }) => amountCents > 0)

// what a change to the leases leaves to settle
export const newLooseEnds = (before: LeaseTerms[], after: LeaseTerms[]) => {
  const old = looseEnds(before)
  return looseEnds(after).filter(
    (end) =>
      !old.some((other) => isSame(other, end)) &&
      // the lease already ended that day
      !(
        end.type === 'daysLeft' &&
        before.some(({ lastDay }) => lastDay === end.lastDay)
      ),
  )
}
