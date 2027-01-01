// STUB: see UI_STUBS.md
import { formatCents } from '../../../utils/currency'
import { daysBetween, formatDay } from '../../../utils/date'
import { firstName } from '../../../utils/first-name'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { NewPayment } from './payment-draft'
import { paidBy } from './payment-method'

const DAYS_APART = 3

// a payment of the same amount from about the same day: two people may both record it
export const findRepeat = (
  rows: LedgerEntry[],
  { amountCents, paidOn, method }: NewPayment,
) => {
  const daysAway = ({ date }: LedgerEntry) =>
    Math.abs(daysBetween(date, paidOn))
  return rows
    .filter(
      (row) =>
        row.type === 'payment' &&
        row.status === 'active' &&
        row.amountCents === amountCents &&
        (row.method === 'credit') === (method === 'credit') &&
        daysAway(row) <= DAYS_APART,
    )
    .toSorted((a, b) => daysAway(a) - daysAway(b))[0]
}

const distance = (from: string, to: string) => {
  const days = daysBetween(from, to)
  if (days === 0) return 'the same day'
  const count = ['one day', 'two days', 'three days'][Math.abs(days) - 1]
  return `${count} ${days > 0 ? 'earlier' : 'later'}`
}

type RepeatWarningInput = {
  repeat: LedgerEntry
  payment: NewPayment
  tenantName: string
  balanceCents: number
  today: string
}

export const repeatWarning = ({
  repeat,
  payment,
  tenantName,
  balanceCents,
  today,
}: RepeatWarningInput) => {
  const { amountCents, method, date } = repeat
  const after = balanceCents - payment.amountCents
  const name = firstName(tenantName)
  const result =
    after < 0
      ? `${name} with a ${formatCents(-after)} credit`
      : `${name} owing ${formatCents(after)}`
  const paid = `${formatCents(amountCents)} ${paidBy[method ?? 'other']}`.trim()
  return `${paid} is already on the statement for ${formatDay(date, today)}, ${distance(date, payment.paidOn)}. Saving this too leaves ${result}.`
}
