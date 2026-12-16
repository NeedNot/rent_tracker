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
  note: null,
})

const paymentToLedger = (p: Payment): Ledger => ({
  type: 'payment',
  id: p.id,
  status: 'active',
  amountCents: p.amountCents,
  balanceAfterCents: null,
  date: p.paidOn,
  note: null,
  month: p.paidOn.slice(0, 7),
})

const cascadePayment = (debts: number[], amountCents: number): number[] => {
  let remaining = Math.max(0, amountCents)
  return debts.map((debt) => {
    const paid = Math.min(debt, remaining)
    remaining -= paid
    return debt - paid
  })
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

  let summary = {
    rentOwedCents: 0,
    balanceCents: 0,
    otherOwedCents: 0,
    lateFeesOwedCents: 0,
  }

  for (const row of ledger) {
    switch (row.type) {
      case 'rent':
        summary.rentOwedCents += row.amountCents
        summary.balanceCents += row.amountCents
        break
      case 'payment':
        summary.balanceCents -= row.amountCents
        // todo this is basically the "rent first option"
        const x = cascadePayment(
          [
            summary.rentOwedCents,
            summary.lateFeesOwedCents,
            summary.otherOwedCents,
          ],
          row.amountCents,
        )
        summary = {
          ...summary,
          rentOwedCents: x[0],
          lateFeesOwedCents: x[1],
          otherOwedCents: x[2],
        }
        break

      case 'lateFee':
        summary.balanceCents += row.amountCents
        summary.lateFeesOwedCents += row.amountCents
        break

      default:
        break
    }
  }

  return {
    summary,
    rows: ledger,
  } satisfies LedgerResult
}
