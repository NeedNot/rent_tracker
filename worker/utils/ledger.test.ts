import { Temporal } from 'temporal-polyfill'
import { describe, expect, it } from 'vitest'
import type { Charge } from '../api/schemas/charges.ts'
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

const charge = (
  chargedOn: string,
  amountCents: number,
  fields: Partial<Charge> = {},
): Charge =>
  ({
    id: `chg_${chargedOn}`,
    tenantId: 'ten_1',
    type: 'charge',
    amountCents,
    chargedOn,
    forMonth: null,
    note: null,
    cancelled: false,
    createdAt: `${chargedOn}T00:00:00Z`,
    ...fields,
  }) as Charge

const ledgerOn = (
  today: string,
  payments: Payment[],
  charges: Charge[] = [],
  overrides: { rules?: Partial<TenantRules>; leases?: Lease[] } = {},
) =>
  computeLedger({
    today: Temporal.PlainDate.from(today),
    rules: { ...rules, ...overrides.rules },
    leases: overrides.leases ?? [lease],
    payments,
    charges,
  })

const summaryOn = (
  today: string,
  payments: Payment[],
  charges: Charge[] = [],
) => ledgerOn(today, payments, charges).summary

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

  it.each([1e9, Number.MAX_SAFE_INTEGER])(
    'is not late within a grace period of %d days',
    (gracePeriodDays) => {
      const { summary } = computeLedger({
        today: Temporal.PlainDate.from('2027-01-15'),
        rules: { ...rules, gracePeriodDays },
        leases: [lease],
        payments: [],
        charges: [],
      })

      expect(summary).toMatchObject({ rentOwedCents: 100000, isLate: false })
    },
  )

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

describe('computeLedger with charges', () => {
  it('adds each kind of charge to the balance and what is owed', () => {
    expect(
      summaryOn(
        '2027-01-02',
        [],
        [
          charge('2027-01-01', 7500),
          charge('2027-01-01', 5000, {
            id: 'chg_fee',
            type: 'lateFee',
            forMonth: '2026-12',
          }),
        ],
      ),
    ).toEqual({
      balanceCents: 112500,
      rentOwedCents: 100000,
      lateFeesOwedCents: 5000,
      otherOwedCents: 7500,
      isLate: false,
    })
  })

  it('names a late fee by the month it is for', () => {
    const { rows } = ledgerOn(
      '2027-02-10',
      [],
      [charge('2027-02-10', 5000, { type: 'lateFee', forMonth: '2027-01' })],
    )

    expect(rows.at(-1)).toMatchObject({
      type: 'lateFee',
      id: 'chg_2027-02-10',
      date: '2027-02-10',
      month: '2027-01',
    })
  })

  it('keeps a cancelled charge in the ledger without counting it', () => {
    const { rows, summary } = ledgerOn(
      '2027-01-15',
      [],
      [charge('2027-01-10', 7500, { cancelled: true })],
    )

    expect(rows.map((r) => [r.status, r.balanceAfterCents])).toEqual([
      ['active', 100000],
      ['cancelled', 100000],
    ])
    expect(summary).toMatchObject({ balanceCents: 100000, otherOwedCents: 0 })
  })

  it('pays rent before a charge when rent comes first', () => {
    expect(
      summaryOn(
        '2027-01-15',
        [payment('2027-01-10', 100000)],
        [charge('2027-01-01', 7500, { createdAt: '2027-01-01T00:00:00Z' })],
      ),
    ).toMatchObject({ rentOwedCents: 0, otherOwedCents: 7500 })
  })

  it('orders same-day entries by when they were made, after rent', () => {
    const { rows } = ledgerOn(
      '2027-01-01',
      [{ ...payment('2027-01-01', 100000), createdAt: '2027-01-01T09:00:00Z' }],
      [charge('2027-01-01', 7500, { createdAt: '2027-01-01T08:00:00Z' })],
    )

    expect(rows.map((r) => [r.type, r.balanceAfterCents])).toEqual([
      ['rent', 100000],
      ['charge', 107500],
      ['payment', 7500],
    ])
  })

  it('orders entries made at the same time by id, after rent', () => {
    const payments = ['pay_c', 'pay_a', 'pay_b'].map((id) => ({
      ...payment('2027-01-01', 10000),
      id,
    }))
    const { rows } = ledgerOn('2027-01-01', payments)

    expect(rows.map((r) => [r.id, r.balanceAfterCents])).toEqual([
      [null, 100000],
      ['pay_a', 90000],
      ['pay_b', 80000],
      ['pay_c', 70000],
    ])
  })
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

describe('computeLedger with tenant rules', () => {
  it.each([
    ['rentFirst', { rentOwedCents: 0, lateFeesOwedCents: 5000 }],
    ['oldestFirst', { rentOwedCents: 5000, lateFeesOwedCents: 0 }],
  ] as const)('pays open charges in %s order', (paymentOrder, owed) => {
    const { summary } = ledgerOn(
      '2027-02-02',
      [payment('2027-01-03', 100000), payment('2027-02-02', 100000)],
      [charge('2027-01-10', 5000, { type: 'lateFee', forMonth: '2027-01' })],
      { rules: { paymentOrder } },
    )

    expect(summary).toMatchObject({ balanceCents: 5000, ...owed })
  })

  // which of the two rentFirst should pay first is undecided; this records what it does today
  it.each([
    ['rentFirst', { lateFeesOwedCents: 0, otherOwedCents: 7500 }],
    ['oldestFirst', { lateFeesOwedCents: 5000, otherOwedCents: 2500 }],
  ] as const)(
    'splits money left after rent between a charge and a newer late fee in %s order',
    (paymentOrder, owed) => {
      const { summary } = ledgerOn(
        '2027-01-15',
        [payment('2027-01-10', 105000)],
        [
          charge('2027-01-05', 7500),
          charge('2027-01-07', 5000, { type: 'lateFee', forMonth: '2027-01' }),
        ],
        { rules: { paymentOrder } },
      )

      expect(summary).toMatchObject({ rentOwedCents: 0, ...owed })
    },
  )

  it("uses the tenant's grace period", () => {
    const isLateOn = (today: string) =>
      ledgerOn(today, [], [], { rules: { gracePeriodDays: 10 } }).summary.isLate

    expect(isLateOn('2027-01-11')).toBe(false)
    expect(isLateOn('2027-01-12')).toBe(true)
  })
})

describe('computeLedger entries', () => {
  it('uses credit for a charge', () => {
    const { rows, summary } = ledgerOn(
      '2027-01-15',
      [payment('2027-01-03', 107500)],
      [charge('2027-01-10', 10000)],
    )

    expect(rows.map((r) => r.balanceAfterCents)).toEqual([100000, -7500, 2500])
    expect(summary).toMatchObject({ balanceCents: 2500, otherOwedCents: 2500 })
  })

  it('is not late for unpaid late fees and charges once rent is paid', () => {
    expect(
      summaryOn(
        '2027-01-31',
        [payment('2027-01-01', 100000)],
        [
          charge('2027-01-07', 5000, { type: 'lateFee', forMonth: '2027-01' }),
          charge('2027-01-08', 7500),
        ],
      ),
    ).toMatchObject({
      rentOwedCents: 0,
      lateFeesOwedCents: 5000,
      otherOwedCents: 7500,
      isLate: false,
    })
  })

  it('lists the first rent on the first due day inside the lease', () => {
    const { rows } = ledgerOn('2027-02-15', [], [], {
      leases: [{ ...lease, firstDay: '2027-01-10' }],
    })

    expect(rows.map((r) => r.date)).toEqual(['2027-02-01'])
  })

  it('names payments and charges by their own month and keeps their notes', () => {
    const { rows } = ledgerOn(
      '2027-01-15',
      [{ ...payment('2027-01-03', 100000), note: 'Paid at the door' }],
      [charge('2027-01-10', 7500, { note: 'Broken window' })],
    )

    expect(rows.slice(1)).toEqual([
      expect.objectContaining({
        type: 'payment',
        month: '2027-01',
        note: 'Paid at the door',
      }),
      expect.objectContaining({
        type: 'charge',
        month: '2027-01',
        note: 'Broken window',
      }),
    ])
  })
})
