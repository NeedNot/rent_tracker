import type { Lease } from '../../../../worker/api/schemas/leases'
import type { TenantRules } from '../../../../worker/db/schema'
import { formatCents } from '../../../utils/currency'
import { formatDate } from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import { ordinal } from '../../../utils/ordinal'

type Terms = Pick<Lease, 'rentCents' | 'dueDay' | 'firstDay' | 'lastDay'>

// the lease of today, or else the next one, or else the last one
export const leaseToShow = <T extends Terms>(leases: T[], today: string) => {
  const oldestFirst = leases.toSorted((a, b) =>
    a.firstDay.localeCompare(b.firstDay),
  )
  return (
    oldestFirst.find(({ lastDay }) => !lastDay || lastDay >= today) ??
    oldestFirst.at(-1)
  )
}

export const rentTerms = ({ rentCents, dueDay }: Terms) =>
  `${formatCents(rentCents)}, due the ${ordinal(dueDay)}`

export const leaseTerm = ({ firstDay, lastDay }: Terms, today: string) => {
  if (firstDay > today) return `Starts ${formatDate(firstDay)}`
  if (!lastDay) return 'No end date'
  return `${lastDay < today ? 'Ended' : 'Ends'} ${formatDate(lastDay)}`
}

// a number of days, because the day it falls on differs from month to month
export const lateFeeTerms = ({
  lateFeeAmount,
  lateFeeUnit,
  gracePeriodDays,
}: TenantRules) => {
  if (lateFeeAmount === 0) return 'None'
  const fee =
    lateFeeUnit === 'cents'
      ? formatCents(lateFeeAmount)
      : `${lateFeeAmount / 100}%`
  return gracePeriodDays === 0
    ? `${fee} after the due date`
    : `${fee} after ${formatCount(gracePeriodDays, 'day')} of grace`
}
