import { formatCents } from '../../../utils/currency'
import { formatDay, formatMonth, formatMonthName } from '../../../utils/date'
import { ordinal } from '../../../utils/ordinal'
import { entryName } from './ledger-entry'
import type { PaidCharge } from './rent-history'
import { rentMonthStatus, statusLook, type RentMonth } from './rent-month'
import type { Statement } from './statement'

type MonthLine = {
  id: string
  label: string
  note: string
  // negative for what was paid
  amountCents: number
}

// "Paid late, on the 9th"
export const monthStatusText = (rent: RentMonth, today: string) => {
  const { month, paidOn, lateOn } = rent
  const status = rentMonthStatus(rent, today)
  const { word } = statusLook[status]
  if (status === 'due') return `Due now, late from ${formatDay(lateOn, today)}`
  if (status === 'paidLate' && paidOn)
    return paidOn.startsWith(month)
      ? `${word}, on the ${ordinal(Number(paidOn.slice(8)))}`
      : `${word}, on ${formatDay(paidOn, today)}`
  return word
}

const isPartOf =
  (month: string) =>
  ({ type, month: chargeMonth }: Pick<PaidCharge, 'type' | 'month'>) =>
    type !== 'charge' && chargeMonth === month

const sum = (charges: { amountCents: number }[]) =>
  charges.reduce((total, { amountCents }) => total + amountCents, 0)

// how much of a payment is for months after this one: "$450 more goes to February"
const laterNote = (charges: PaidCharge[], month: string, today: string) => {
  const later = charges.filter((c) => c.type === 'rent' && c.month > month)
  const [first] = later
  const last = later.at(-1)
  if (!first || !last) return undefined
  const from = `${month}-01`
  const names =
    first === last
      ? formatMonthName(last.month, from)
      : `${formatMonth(first.month)} ${later.length === 2 ? 'and' : 'to'} ${formatMonthName(last.month, from)}`
  const goes = last.date > today ? 'goes' : 'went'
  return `${formatCents(sum(later))} more ${goes} to ${names}`
}

// One month's rent and its late fee, and the payments that went to them. A payment shows only
// the part that did.
export const monthStatement = (
  { rows, months, paidCharges, tenant: { today } }: Statement,
  month: string,
) => {
  const rent = months.find((r) => r.month === month)
  if (!rent) return undefined
  const inMonth = isPartOf(month)

  const fees = rows
    .filter((row) => row.type === 'lateFee' && row.month === month)
    .map((row) => ({
      id: row.id ?? row.date,
      date: row.date,
      label: 'Late fee',
      note: `Added ${formatDay(row.date, today)}`,
      amountCents: row.amountCents,
    }))
  const payments = rows.flatMap((row) => {
    const charges = (row.id && paidCharges[row.id]) || []
    const here = charges.filter(inMonth)
    if (here.length === 0) return []
    const day = formatDay(row.date, today)
    const later = laterNote(charges, month, today)
    const both = here.some((c) => c.type === 'lateFee') && here.length > 1
    return {
      id: row.id ?? row.date,
      date: row.date,
      label: entryName(row),
      note: later
        ? `${row.method === 'credit' ? 'Added' : 'Paid'} ${day}. ${later}`
        : both
          ? `${day}, covered both`
          : day,
      amountCents: -sum(here),
    }
  })

  const lines: MonthLine[] = [
    {
      id: 'rent',
      label: `${formatMonth(month)} rent`,
      note: `Due ${formatDay(rent.dueOn, today)}`,
      amountCents: rent.rentCents,
    },
    ...[...fees, ...payments].sort((a, b) => a.date.localeCompare(b.date)),
  ]
  const leftCents = sum(lines)
  const isDue = rent.dueOn <= today

  return {
    status: statusLook[rentMonthStatus(rent, today)].mark,
    statusText: monthStatusText(rent, today),
    lines,
    total: {
      label: isDue ? 'Still owed' : 'Left to pay',
      amountCents: leftCents,
    },
    canPay: isDue && leftCents > 0,
  }
}
