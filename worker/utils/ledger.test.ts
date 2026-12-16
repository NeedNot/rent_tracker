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

const payment = (paidOn: string, amountCents: number): Payment =>
  ({
    id: `pay_${paidOn}`,
    tenantId: 'ten_1',
    amountCents,
    paidOn,
    note: null,
    createdAt: `${paidOn}T00:00:00Z`,
  }) as Payment

const summaryOn = (today: string, payments: Payment[]) =>
  computeLedger({
    today: Temporal.PlainDate.from(today),
    rules,
    leases: [lease],
    payments,
  }).summary

describe('computeLedger', () => {
  it('applies a prepayment to rent that comes due later', () => {
    expect(summaryOn('2027-01-15', [payment('2026-12-20', 100000)])).toEqual({
      balanceCents: 0,
      rentOwedCents: 0,
      lateFeesOwedCents: 0,
      otherOwedCents: 0,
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
    })
  })
})

describe('applyPayment', () => {
  const open = [
    { type: 'lateFee' as const, remainingCents: 5000 },
    { type: 'rent' as const, remainingCents: 100000 },
  ]

  it('pays rent before an older late fee when rent comes first', () => {
    expect(applyPayment(open, 100000, 'rentFirst')).toEqual([
      { type: 'lateFee', remainingCents: 5000 },
    ])
  })

  it('pays the older late fee first when oldest comes first', () => {
    expect(applyPayment(open, 100000, 'oldestFirst')).toEqual([
      { type: 'rent', remainingCents: 5000 },
    ])
  })

  it('drops every charge when the payment covers them all', () => {
    expect(applyPayment(open, 200000, 'oldestFirst')).toEqual([])
  })
})
