import type { Lease } from '../../../../worker/api/schemas/leases'
import { formatCents } from '../../../utils/currency'
import { addMonths, formatDate } from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import { ordinal } from '../../../utils/ordinal'
import { leaseToShow } from './lease-details'
import { lastMonthOf, type LeaseTerms } from './lease-months'

const dates = ({ firstDay, lastDay }: LeaseTerms, today: string) => {
  if (firstDay > today) return `Lease starts ${formatDate(firstDay)}.`
  if (!lastDay) return 'No end date.'
  return `Lease ${lastDay < today ? 'ended' : 'ends'} ${formatDate(lastDay)}.`
}

// "Due the 1st, late after 5 days of grace. Lease ends Feb 28, 2027."
export const leaseSentence = (
  lease: LeaseTerms,
  gracePeriodDays: number,
  today: string,
) => {
  const late =
    gracePeriodDays === 0
      ? 'late the next day'
      : `late after ${formatCount(gracePeriodDays, 'day')} of grace`
  return `Due the ${ordinal(lease.dueDay)}, ${late}. ${dates(lease, today)}`
}

// What the Rent page says before it lists every lease. Undefined without one.
export const rentOverview = (
  leases: Lease[],
  today: string,
  editPath: string,
) => {
  const lease = leaseToShow(leases, today)
  if (!lease) return undefined
  const oldestFirst = leases.toSorted((a, b) =>
    a.firstDay.localeCompare(b.firstDay),
  )
  const nextMonth = addMonths(today.slice(0, 7), 1)
  const last = oldestFirst.at(-1)
  const lastMonth = last && lastMonthOf(last)

  return {
    lease,
    coming: oldestFirst
      .filter(({ firstDay }) => firstDay > today && firstDay > lease.firstDay)
      .map(({ id, rentCents, dueDay, firstDay, lastDay }) => ({
        id,
        label: `From ${formatDate(firstDay)}`,
        note: `Due the ${ordinal(dueDay)}, ${lastDay ? `ends ${formatDate(lastDay)}` : 'no end date'}`,
        amount: formatCents(rentCents),
      })),
    // a lease that hasn't started has no months to keep the old rent for
    changeRent:
      lease.firstDay > today
        ? `${editPath}?lease=${lease.id}`
        : `${editPath}?add=${nextMonth}`,
    // only a lease with an end can be renewed
    second: lastMonth
      ? {
          label: 'Renew lease',
          to: `${editPath}?add=${addMonths(lastMonth, 1)}`,
        }
      : { label: 'Edit dates', to: `${editPath}?lease=${lease.id}` },
  }
}
