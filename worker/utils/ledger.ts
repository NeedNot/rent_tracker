import { Temporal } from 'temporal-polyfill'
import type { Charge } from '../api/schemas/charges.ts'
import type { Lease } from '../api/schemas/leases.ts'
import type { LedgerEntry } from '../api/schemas/ledger.ts'
import type { Payment } from '../api/schemas/payments.ts'
import type { TenantRules } from '../db/schema.ts'

type LedgerInput = {
  today: Temporal.PlainDate
  rules: TenantRules
  leases: Lease[]
  payments: Payment[]
  charges: Charge[]
}

type LedgerResult = {
  rows: LedgerEntry[]
  summary: {
    balanceCents: number
    rentOwedCents: number
    lateFeesOwedCents: number
    otherOwedCents: number
    isLate: boolean
  }
}

// a ledger row before its running balance is known
type UnbalancedEntry = Omit<LedgerEntry, 'balanceAfterCents'>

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
): UnbalancedEntry => ({
  type: 'rent',
  id: null,
  status: 'active',
  amountCents: amountCents,
  date: d.toString(),
  month: d.toPlainYearMonth().toString(),
  method: null,
  note: null,
})

const paymentToLedger = (p: Payment): UnbalancedEntry => ({
  type: 'payment',
  id: p.id,
  status: p.status,
  amountCents: p.amountCents,
  date: p.paidOn,
  method: p.method,
  note: p.note,
  month: p.paidOn.slice(0, 7),
})

const chargeToLedger = (c: Charge): UnbalancedEntry => ({
  type: c.type,
  id: c.id,
  status: c.cancelled ? 'cancelled' : 'active',
  amountCents: c.amountCents,
  date: c.chargedOn,
  method: null,
  note: c.note,
  month: c.forMonth ?? c.chargedOn.slice(0, 7),
})

type OpenChargeType = Exclude<LedgerEntry['type'], 'payment'>

// a charge with money still owed on it; kept in the order the charges posted
export type OpenCharge = {
  type: OpenChargeType
  date: string
  remainingCents: number
}

const rentFirstRank: Record<OpenChargeType, number> = {
  rent: 0,
  lateFee: 1,
  charge: 2,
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

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

export function computeLedger({
  today,
  rules,
  leases,
  payments,
  charges,
}: LedgerInput) {
  // rent has no createdAt, so the empty string puts it first on its due day
  const entries = [
    ...leases.flatMap((lease) =>
      [...dueDates(lease, today)].map((d) => ({
        row: dueDateToLedger(d, lease.rentCents),
        createdAt: '',
      })),
    ),
    ...payments.map((p) => ({
      row: paymentToLedger(p),
      createdAt: p.createdAt,
    })),
    ...charges.map((c) => ({ row: chargeToLedger(c), createdAt: c.createdAt })),
  ]

  // oldest first, and entries on the same day in the order they were made; id settles exact ties
  // YYYY-MM-DD and ISO timestamps sort in time order, so skip parsing them
  const sorted = entries
    .sort(
      (a, b) =>
        compare(a.row.date, b.row.date) ||
        compare(a.createdAt, b.createdAt) ||
        compare(a.row.id ?? '', b.row.id ?? ''),
    )
    .map((e) => e.row)

  // a negative balance is credit; credit and open charges never exist together
  let balanceCents = 0
  let open: OpenCharge[] = []
  const rows: LedgerEntry[] = []

  for (const row of sorted) {
    // cancelled and bounced entries stay listed without counting
    if (row.status === 'active') {
      if (row.type === 'payment') {
        balanceCents -= row.amountCents
        open = applyPayment(open, row.amountCents, rules.paymentOrder)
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
    }
    rows.push({ ...row, balanceAfterCents: balanceCents })
  }

  // counts up from the due date; subtracting a huge grace period from today would throw
  const isPastGrace = (dueDate: string) =>
    today.since(dueDate).days > rules.gracePeriodDays

  const owed = (type: OpenChargeType) =>
    open
      .filter((c) => c.type === type)
      .reduce((sum, c) => sum + c.remainingCents, 0)

  return {
    summary: {
      balanceCents,
      rentOwedCents: owed('rent'),
      lateFeesOwedCents: owed('lateFee'),
      otherOwedCents: owed('charge'),
      isLate: open.some((c) => c.type === 'rent' && isPastGrace(c.date)),
    },
    rows,
  } satisfies LedgerResult
}
