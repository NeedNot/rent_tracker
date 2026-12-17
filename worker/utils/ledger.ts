import { Temporal } from 'temporal-polyfill'
import type { Lease } from '../api/schemas/leases.ts'
import type { Ledger } from '../api/schemas/ledger.ts'
import type { Payment } from '../api/schemas/payments.ts'
import type { TenantRules } from '../db/schema.ts'

type LedgerInput = {
  today: Temporal.PlainDate
  rules: TenantRules
  leases: Lease[]
  payments: Payment[]
}

type LedgerResult = {
  rows: Ledger[]
  summary: {
    balanceCents: number
    rentOwedCents: number
    lateFeesOwedCents: number
    otherOwedCents: number
    isLate: boolean
  }
}

function* dueDates(lease: Lease, today: Temporal.PlainDate) {
  const first = Temporal.PlainDate.from(lease.firstDay)
  const end =
    lease.lastDay && Temporal.PlainDate.compare(lease.lastDay, today) < 0
      ? Temporal.PlainDate.from(lease.lastDay)
      : today
  let month = first.toPlainYearMonth()
  while (true) {
    const due = month.toPlainDate({
      day: Math.min(lease.dueDay, month.daysInMonth),
    })
    if (Temporal.PlainDate.compare(due, end) > 0) return
    if (Temporal.PlainDate.compare(due, first) >= 0) yield due
    month = month.add({ months: 1 })
  }
}

const dueDateToLedger = (
  d: Temporal.PlainDate,
  amountCents: number,
): Ledger => ({
  type: 'rent',
  id: null,
  status: 'active',
  amountCents: amountCents,
  balanceAfterCents: null,
  date: d.toString(),
  month: d.toPlainYearMonth().toString(),
  method: null,
  note: null,
})

const paymentToLedger = (p: Payment): Ledger => ({
  type: 'payment',
  id: p.id,
  status: p.status,
  amountCents: p.amountCents,
  balanceAfterCents: null,
  date: p.paidOn,
  method: p.method,
  note: p.note,
  month: p.paidOn.slice(0, 7),
})

type ChargeType = 'rent' | 'lateFee' | 'custom'

// a charge with money still owed on it; kept in the order the charges posted
export type OpenCharge = {
  type: ChargeType
  date: string
  remainingCents: number
}

const rentFirstRank: Record<ChargeType, number> = {
  rent: 0,
  lateFee: 1,
  custom: 2,
}

// pays open charges in the tenant's payment order; whatever is left is credit, which balanceCents already holds
export const applyPayment = (
  open: OpenCharge[],
  amountCents: number,
  paymentOrder: TenantRules['paymentOrder'],
): OpenCharge[] => {
  // open is already oldest first; sort is stable, so rentFirst keeps age order within each type
  const ordered =
    paymentOrder === 'rentFirst'
      ? open.toSorted((a, b) => rentFirstRank[a.type] - rentFirstRank[b.type])
      : open
  let remaining = amountCents
  const paid = new Map<OpenCharge, number>()
  for (const charge of ordered) {
    const amount = Math.min(charge.remainingCents, remaining)
    paid.set(charge, amount)
    remaining -= amount
  }
  return open
    .map((c) => ({
      ...c,
      remainingCents: c.remainingCents - (paid.get(c) ?? 0),
    }))
    .filter((c) => c.remainingCents > 0)
}

export function computeLedger({ today, rules, leases, payments }: LedgerInput) {
  const rentRows = leases.flatMap((lease) =>
    [...dueDates(lease, today)].map((d) => dueDateToLedger(d, lease.rentCents)),
  )
  const paymentRows = payments.map(paymentToLedger)

  //zip the ledger sorted oldest to newest
  // YYYY-MM-DD strings sort in date order, so skip parsing them
  const ledger = [...rentRows, ...paymentRows].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
  )

  // a negative balance is credit; credit and open charges never exist together
  let balanceCents = 0
  let open: OpenCharge[] = []

  for (const row of ledger) {
    if (row.type === 'payment') {
      if (row.status === 'active') {
        balanceCents -= row.amountCents
        open = applyPayment(open, row.amountCents, rules.paymentOrder)
      }
    } else {
      const fromCredit = Math.min(Math.max(0, -balanceCents), row.amountCents)
      balanceCents += row.amountCents
      if (row.amountCents > fromCredit) {
        open.push({
          type: row.type,
          date: row.date,
          remainingCents: row.amountCents - fromCredit,
        })
      }
    }
    row.balanceAfterCents = balanceCents
  }

  const lateAfter = today.subtract({ days: rules.gracePeriodDays }).toString()

  const owed = (type: ChargeType) =>
    open
      .filter((c) => c.type === type)
      .reduce((sum, c) => sum + c.remainingCents, 0)

  return {
    summary: {
      balanceCents,
      rentOwedCents: owed('rent'),
      lateFeesOwedCents: owed('lateFee'),
      otherOwedCents: owed('custom'),
      isLate: open.some((c) => c.type === 'rent' && c.date < lateAfter),
    },
    rows: ledger,
  } satisfies LedgerResult
}
