import type { Lease } from '../../../../worker/api/schemas/leases'
import { addDays, addMonths, monthsBetween } from '../../../utils/date'
import { dueDateIn, firstDayOf } from './new-lease'

export type LeaseTerms = Pick<
  Lease,
  'rentCents' | 'dueDay' | 'firstDay' | 'lastDay'
>

export const lastDayOf = (month: string) =>
  addDays(firstDayOf(addMonths(month, 1)), -1)

// A lease charges rent for the months whose due date lies within it.
export const firstMonthOf = ({
  firstDay,
  dueDay,
}: Pick<LeaseTerms, 'firstDay' | 'dueDay'>) => {
  const month = firstDay.slice(0, 7)
  return dueDateIn(month, dueDay) >= firstDay ? month : addMonths(month, 1)
}

// null without an end
export const lastMonthOf = ({
  lastDay,
  dueDay,
}: Pick<LeaseTerms, 'lastDay' | 'dueDay'>) => {
  if (!lastDay) return null
  const month = lastDay.slice(0, 7)
  return dueDateIn(month, dueDay) <= lastDay ? month : addMonths(month, -1)
}

// the rent that was charged by a day
export const chargedUntil = (leases: LeaseTerms[], day: string) =>
  leases
    .flatMap((lease) =>
      monthsBetween(
        firstMonthOf(lease),
        lastMonthOf({ ...lease, lastDay: lease.lastDay ?? day }) ?? '',
      ).map((month) => ({
        dueOn: dueDateIn(month, lease.dueDay),
        rentCents: lease.rentCents,
      })),
    )
    .filter(({ dueOn, rentCents }) => dueOn <= day && rentCents > 0)
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn))
