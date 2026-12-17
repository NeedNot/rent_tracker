import { Temporal } from 'temporal-polyfill'
import { describe, expect, it } from 'vitest'
import type { Lease } from '../api/schemas/leases.ts'
import type { Payment } from '../api/schemas/payments.ts'
import type { TenantRules } from '../db/schema.ts'
import { applyPayment, computeLedger } from './ledger.ts'

const rules: TenantRules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 0,
  lateFeeUnit: 'cents',
}

const lease: Lease = {
  id: 'lse_1',
  tenantId: 'ten_1',
  rentCents: 100000,
  dueDay: 1,
  firstDay: '2027-01-01',
  lastDay: null,
  createdAt: '2026-12-01T00:00:00Z',
  closedByLeaseId: null,
} as Lease

const payment = (
  paidOn: string,
  amountCents: number,
  status: Payment['status'] = 'active',
): Payment =>
  ({
    id: `pay_${paidOn}`,
    tenantId: 'ten_1',
    amountCents,
    paidOn,
    method: 'zelle',
    note: null,
    status,
    createdAt: `${paidOn}T00:00:00Z`,
  }) as Payment

const ledgerOn = (today: string, payments: Payment[]) =>
  computeLedger({
    today: Temporal.PlainDate.from(today),
    rules,
    leases: [lease],
    payments,
  })

const summaryOn = (today: string, payments: Payment[]) =>
  ledgerOn(today, payments).summary

describe('computeLedger', () => {
  it('applies a prepayment to rent that comes due later', () => {
    expect(summaryOn('2027-01-15', [payment('2026-12-20', 100000)])).toEqual({
      balanceCents: 0,
      rentOwedCents: 0,
      lateFeesOwedCents: 0,
      otherOwedCents: 0,
      isLate: false,
    })
  })

  it('keeps an overpayment as credit for the next rent', () => {
    const payments = [payment('2027-01-01', 150000)]

    expect(summaryOn('2027-01-15', payments)).toMatchObject({
      balanceCents: -50000,
      rentOwedCents: 0,
    })
    expect(summaryOn('2027-02-15', payments)).toMatchObject({
      balanceCents: 50000,
      rentOwedCents: 50000,
    })
  })

  it('owes the rent no payment covered', () => {
    expect(summaryOn('2027-02-15', [payment('2027-01-03', 40000)])).toEqual({
      balanceCents: 160000,
      rentOwedCents: 160000,
      lateFeesOwedCents: 0,
      otherOwedCents: 0,
      isLate: true,
    })
  })

  it('records the balance after each row', () => {
    const { rows } = ledgerOn('2027-02-15', [payment('2027-01-03', 150000)])

    expect(rows.map((r) => r.balanceAfterCents)).toEqual([
      100000, -50000, 50000,
    ])
  })

  it('is late only once unpaid rent is past the grace period', () => {
    expect(summaryOn('2027-01-06', []).isLate).toBe(false)
    expect(summaryOn('2027-01-07', []).isLate).toBe(true)
  })

  it.each(['cancelled', 'bounced'] as const)(
    'keeps a %s payment in the ledger without counting it',
    (status) => {
      const { rows, summary } = ledgerOn('2027-01-15', [
        payment('2027-01-03', 100000, status),
      ])

      expect(rows.map((r) => [r.status, r.balanceAfterCents])).toEqual([
        ['active', 100000],
        [status, 100000],
      ])
      expect(summary).toMatchObject({ rentOwedCents: 100000, isLate: true })
    },
  )
})

describe('applyPayment', () => {
  const open = [
    { type: 'lateFee' as const, date: '2027-01-06', remainingCents: 5000 },
    { type: 'rent' as const, date: '2027-02-01', remainingCents: 100000 },
  ]

  it('pays rent before an older late fee when rent comes first', () => {
    expect(applyPayment(open, 100000, 'rentFirst')).toEqual([
      { type: 'lateFee', date: '2027-01-06', remainingCents: 5000 },
    ])
  })

  it('pays the older late fee first when oldest comes first', () => {
    expect(applyPayment(open, 100000, 'oldestFirst')).toEqual([
      { type: 'rent', date: '2027-02-01', remainingCents: 5000 },
    ])
  })

  it('drops every charge when the payment covers them all', () => {
    expect(applyPayment(open, 200000, 'oldestFirst')).toEqual([])
  })
})
