import type { TenantRules } from '../../../../worker/db/schema'
import { formatCents } from '../../../utils/currency'
import { daysBetween, formatMonth, formatMonthYear } from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import { lateFeeCents } from '../../../utils/late-fee'
import type { RentMonth } from '../../ledger/types/rent-month'

export type LateFeeSuggestion = {
  month: string
  amountCents: number
}

// the oldest late month that has no late fee yet, not even a waived one
export const lateFeeToSuggest = (
  months: RentMonth[],
  rules: TenantRules,
  // months it was turned down for
  dismissed: string[],
  today: string,
): (LateFeeSuggestion & { question: string }) | undefined => {
  const late = months.find(
    ({ month, rentCents, paidCents, lateOn, lateFee }) =>
      paidCents < rentCents &&
      lateOn <= today &&
      !lateFee &&
      !dismissed.includes(month),
  )
  if (!late) return undefined
  const amountCents = lateFeeCents(rules, late.rentCents)
  if (amountCents === 0) return undefined

  const { month, dueOn } = late
  const name = month.startsWith(today.slice(0, 4))
    ? formatMonth(month)
    : formatMonthYear(month)
  const days = formatCount(daysBetween(dueOn, today), 'day')
  return {
    month,
    amountCents,
    question: `${name} is ${days} late. Add the ${formatCents(amountCents)} late fee?`,
  }
}
