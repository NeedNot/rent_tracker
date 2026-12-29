import { formatCents } from '../../../utils/currency'
import { daysBetween } from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'

export type UnpaidTenant = {
  id: string
  name: string
  unit: string
  groupName: string
  paidCents: number
  owedCents: number
  dueOn: string
}

export const unpaidReason = (
  { paidCents, dueOn }: Pick<UnpaidTenant, 'paidCents' | 'dueOn'>,
  today: string,
) => {
  const paid =
    paidCents > 0 ? `${formatCents(paidCents)} paid so far` : 'Nothing paid yet'
  const days = daysBetween(dueOn, today)
  if (days <= 0) return `${paid}, rent is due today.`
  return `${paid}, ${formatCount(days, 'day')} since rent was due.`
}
