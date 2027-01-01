import { formatCents } from '../../../utils/currency'
import { formatDay, formatMonth, formatMonthName } from '../../../utils/date'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { OpenCharge } from '../../ledger/types/rent-history'
import type { RentMonth } from '../../ledger/types/rent-month'

const owedSentence = (rows: LedgerEntry[], today: string) => {
  const payment = rows.findLast(
    ({ type, status, method }) =>
      type === 'payment' && status === 'active' && method !== 'credit',
  )
  if (!payment) return 'Total balance. Nothing paid yet.'
  const paidOn = formatDay(payment.date, today)
  return payment.month === today.slice(0, 7)
    ? `Total balance. ${formatCents(payment.amountCents)} was paid on ${paidOn}.`
    : `Total balance. Nothing paid since ${paidOn}.`
}

const settledSentence = (months: RentMonth[], today: string) => {
  const next = months.find(({ dueOn }) => dueOn > today)
  return next
    ? `Nothing owed. Next rent is ${formatCents(next.rentCents)} on ${formatDay(next.dueOn, today)}.`
    : 'Nothing owed.'
}

// "Covers January and $450 of February 2027."
const creditSentence = (months: RentMonth[], today: string) => {
  const ahead = months.filter(
    ({ dueOn, paidCents }) => dueOn > today && paidCents > 0,
  )
  const last = ahead.at(-1)
  if (!last) return 'No rent is coming up that it could pay.'

  const isPart = last.paidCents < last.rentCents
  const lastName = isPart
    ? `${formatCents(last.paidCents)} of ${formatMonthName(last.month, today)}`
    : formatMonthName(last.month, today)
  const before = ahead.slice(0, -1).map(({ month }) => formatMonth(month))
  if (before.length === 0) return `Covers ${lastName}.`
  if (before.length === 1) return `Covers ${before[0]} and ${lastName}.`
  if (!isPart) return `Covers ${before[0]} to ${lastName}.`
  const full =
    before.length === 2 ? before.join(', ') : `${before[0]} to ${before.at(-1)}`
  return `Covers ${full} and ${lastName}.`
}

type BalanceSentenceInput = {
  balanceCents: number
  // oldest first
  rows: LedgerEntry[]
  months: RentMonth[]
  hasRent: boolean
  today: string
}

export const balanceSentence = ({
  balanceCents,
  rows,
  months,
  hasRent,
  today,
}: BalanceSentenceInput) => {
  if (balanceCents > 0) return owedSentence(rows, today)
  if (balanceCents < 0) return creditSentence(months, today)
  return hasRent
    ? settledSentence(months, today)
    : 'No rent set up yet, so nothing is being charged.'
}

type NamedCharge = Pick<OpenCharge, 'type' | 'month' | 'note'>

// a line in a list of charges, such as under a balance that is owed
export const chargeName = (
  { type, month, note }: NamedCharge,
  charges: NamedCharge[],
  today: string,
) => {
  if (type === 'charge') return note ?? 'Charge'
  if (type === 'rent') return `${formatMonthName(month, today)} rent`
  const isOnlyFee =
    charges.filter((charge) => charge.type === 'lateFee').length === 1
  return isOnlyFee
    ? 'Late fee'
    : `Late fee for ${formatMonthName(month, today)}`
}
