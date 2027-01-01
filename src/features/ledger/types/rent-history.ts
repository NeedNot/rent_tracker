import type { Lease } from '../../../../worker/api/schemas/leases'
import type { TenantRules } from '../../../../worker/db/schema'
import { addMonths } from '../../../utils/date'
import { dueDateIn, lateFrom } from '../../leases/types/new-lease'
import type { LedgerEntry } from './ledger-entry'
import type { RentMonth } from './rent-month'

type Charge = Pick<LedgerEntry, 'month' | 'date' | 'amountCents' | 'note'> & {
  type: Exclude<LedgerEntry['type'], 'payment'>
  paidCents: number
  // how much of that was credits
  creditCents: number
  paidOn: string | null
}

export type OpenCharge = Pick<Charge, 'type' | 'month' | 'date' | 'note'> & {
  owedCents: number
}

// a charge that a payment went to, and how much of the payment
export type PaidCharge = Pick<Charge, 'type' | 'month' | 'date' | 'note'> & {
  amountCents: number
}

export type RentHistory = {
  // oldest first
  months: RentMonth[]
  // what the balance is made of, oldest first
  openCharges: OpenCharge[]
  // where the money of each payment went, by the payment's id
  paidCharges: Record<string, PaidCharge[]>
}

type RentHistoryInput = {
  // oldest first, as the API sends them
  rows: LedgerEntry[]
  leases: Pick<Lease, 'rentCents' | 'dueDay' | 'firstDay' | 'lastDay'>[]
  rules: TenantRules
  today: string
}

// cents is what is left to spend
type Payment = { id: string; date: string; cents: number; isCredit: boolean }

const newCharge = (
  charge: Omit<Charge, 'paidCents' | 'creditCents' | 'paidOn'>,
): Charge => ({
  ...charge,
  paidCents: 0,
  creditCents: 0,
  paidOn: null,
})

const comingRent = (
  leases: RentHistoryInput['leases'],
  today: string,
): Charge[] => {
  const last = `${Number(today.slice(0, 4)) + 1}-12`
  const charges: Charge[] = []
  for (
    let month = today.slice(0, 7);
    month <= last;
    month = addMonths(month, 1)
  )
    for (const { rentCents, dueDay, firstDay, lastDay } of leases) {
      const date = dueDateIn(month, dueDay)
      if (date > today && date >= firstDay && (!lastDay || date <= lastDay))
        charges.push(
          newCharge({
            type: 'rent',
            month,
            date,
            amountCents: rentCents,
            note: null,
          }),
        )
    }
  return charges
}

const rank = { rent: 0, lateFee: 1, charge: 2 }

// Follows every payment to the charges it paid, the way the API's ledger does
// it: a payment goes to what is owed, and the rest waits for the next charge.
export const rentHistory = ({
  rows,
  leases,
  rules,
  today,
}: RentHistoryInput): RentHistory => {
  const charges: Charge[] = []
  const credit: Payment[] = []
  const paidCharges: RentHistory['paidCharges'] = {}

  const pay = (charge: Charge, payment: Payment) => {
    const cents = Math.min(charge.amountCents - charge.paidCents, payment.cents)
    if (cents === 0) return
    charge.paidCents += cents
    if (payment.isCredit) charge.creditCents += cents
    charge.paidOn = payment.date
    payment.cents -= cents
    const { type, month, date, note } = charge
    const paid = { type, month, date, note, amountCents: cents }
    ;(paidCharges[payment.id] ??= []).push(paid)
  }
  const add = (charge: Charge) => {
    charges.push(charge)
    for (const payment of credit) pay(charge, payment)
  }

  for (const row of rows) {
    if (row.status !== 'active') continue
    if (row.type === 'payment') {
      const payment = {
        id: row.id ?? '',
        date: row.date,
        cents: row.amountCents,
        isCredit: row.method === 'credit',
      }
      const inOrder =
        rules.paymentOrder === 'rentFirst'
          ? charges.toSorted((a, b) => rank[a.type] - rank[b.type])
          : charges
      // a credit goes to its own month first, even when an older one is unpaid
      if (payment.isCredit)
        for (const charge of charges)
          if (charge.type === 'rent' && charge.month === row.month)
            pay(charge, payment)
      for (const charge of inOrder) pay(charge, payment)
      credit.push(payment)
    } else {
      add(newCharge({ ...row, type: row.type }))
    }
  }

  const openCharges = charges
    .filter((charge) => charge.paidCents < charge.amountCents)
    .map(({ type, month, date, note, amountCents, paidCents }) => ({
      type,
      month,
      date,
      note,
      owedCents: amountCents - paidCents,
    }))

  comingRent(leases, today).forEach(add)

  const lateFeeOf = (month: string): RentMonth['lateFee'] => {
    const fees = charges.filter(
      (c) => c.type === 'lateFee' && c.month === month,
    )
    const total = fees.reduce((sum, fee) => sum + fee.amountCents, 0)
    const owed = total - fees.reduce((sum, fee) => sum + fee.paidCents, 0)
    if (owed > 0) return { status: 'due', amountCents: owed }
    return total > 0 ? { status: 'paid', amountCents: total } : null
  }

  const months = new Map<string, RentMonth>()
  for (const charge of charges) {
    // a lease with free months charges nothing
    if (charge.type !== 'rent' || charge.amountCents === 0) continue
    const { month, date, amountCents, paidCents, creditCents, paidOn } = charge
    // two leases can share a month
    const other = months.get(month)
    months.set(month, {
      month,
      rentCents: amountCents + (other?.rentCents ?? 0),
      paidCents: paidCents + (other?.paidCents ?? 0),
      creditCents: creditCents + (other?.creditCents ?? 0),
      dueOn: other?.dueOn ?? date,
      lateOn: other?.lateOn ?? lateFrom(date, rules.gracePeriodDays),
      paidOn: paidOn ?? other?.paidOn ?? null,
      lateFee: lateFeeOf(month),
    })
  }

  return { months: [...months.values()], openCharges, paidCharges }
}
