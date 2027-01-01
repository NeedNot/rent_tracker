import { describe, expect, it } from 'vitest'
import { rentHistory } from './rent-history'
import type { LedgerEntry } from './ledger-entry'

const today = '2026-12-21'
const rules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 5000,
  lateFeeUnit: 'cents',
} as const
const lease = {
  rentCents: 100000,
  dueDay: 1,
  firstDay: '2026-11-01',
  lastDay: null,
}

const entry = (
  type: LedgerEntry['type'],
  date: string,
  dollars: number,
  more: Partial<LedgerEntry> = {},
): LedgerEntry => ({
  type,
  id: null,
  date,
  month: date.slice(0, 7),
  amountCents: dollars * 100,
  balanceAfterCents: 0,
  status: 'active',
  method: null,
  note: null,
  ...more,
})
const november = entry('rent', '2026-11-01', 1000)
const december = entry('rent', '2026-12-01', 1000)

const history = (rows: LedgerEntry[], more = {}) =>
  rentHistory({ rows, leases: [lease], rules, today, ...more })

const month = ({ months }: ReturnType<typeof rentHistory>, name: string) =>
  months.find((m) => m.month === name)

describe('rentHistory', () => {
  it('pays the oldest rent first and leaves the rest open', () => {
    const result = history([
      november,
      december,
      entry('payment', '2026-12-05', 1600),
    ])

    expect(month(result, '2026-11')).toMatchObject({
      paidCents: 100000,
      paidOn: '2026-12-05',
    })
    expect(month(result, '2026-12')).toMatchObject({ paidCents: 60000 })
    expect(result.openCharges).toEqual([
      {
        type: 'rent',
        month: '2026-12',
        date: '2026-12-01',
        note: null,
        owedCents: 40000,
      },
    ])
  })

  it('uses a credit for its own month before older rent', () => {
    const credit = (month: string) =>
      history([
        november,
        december,
        entry('payment', '2026-12-21', 300, { method: 'credit', month }),
      ])

    const result = credit('2026-12')
    expect(month(result, '2026-12')).toMatchObject({
      paidCents: 30000,
      creditCents: 30000,
    })
    expect(month(result, '2026-11')).toMatchObject({ paidCents: 0 })
    // a month without rent
    expect(month(credit('2026-10'), '2026-11')).toMatchObject({
      paidCents: 30000,
    })
  })

  it('follows the payment order between rent and an older late fee', () => {
    const rows = [
      november,
      entry('payment', '2026-11-20', 1000),
      entry('lateFee', '2026-11-20', 50),
      december,
      entry('payment', '2026-12-02', 1000),
    ]

    expect(history(rows).openCharges).toMatchObject([
      { type: 'lateFee', owedCents: 5000 },
    ])
    expect(
      history(rows, { rules: { ...rules, paymentOrder: 'oldestFirst' } })
        .openCharges,
    ).toMatchObject([{ type: 'rent', owedCents: 5000 }])
  })

  it('spends credit on the months to come', () => {
    const result = history([
      november,
      december,
      entry('payment', '2026-12-05', 3500),
    ])

    expect(result.openCharges).toEqual([])
    expect(month(result, '2027-01')).toMatchObject({
      paidCents: 100000,
      paidOn: '2026-12-05',
    })
    expect(month(result, '2027-02')).toMatchObject({ paidCents: 50000 })
    expect(month(result, '2027-03')).toMatchObject({ paidCents: 0 })
  })

  it('tells where each payment went, also to months to come', () => {
    const { paidCharges } = history([
      november,
      entry('payment', '2026-11-02', 700, { id: 'pay_1' }),
      entry('payment', '2026-11-05', 1800, { id: 'pay_2' }),
      december,
    ])

    expect(paidCharges.pay_1).toMatchObject([
      { type: 'rent', month: '2026-11', amountCents: 70000 },
    ])
    expect(paidCharges.pay_2).toMatchObject([
      { month: '2026-11', amountCents: 30000 },
      { month: '2026-12', amountCents: 100000 },
      { month: '2027-01', amountCents: 50000 },
    ])
  })

  it('ignores cancelled and bounced payments', () => {
    const result = history([
      november,
      entry('payment', '2026-11-02', 1000, { status: 'bounced' }),
      entry('payment', '2026-11-03', 1000, { status: 'cancelled' }),
    ])

    expect(month(result, '2026-11')).toMatchObject({
      paidCents: 0,
      paidOn: null,
    })
  })

  it('tells whether a late fee is due or paid', () => {
    const fee = entry('lateFee', '2026-11-08', 50)
    const payment = entry('payment', '2026-11-09', 1050)
    const feeAfter = (rows: LedgerEntry[]) =>
      month(history(rows), '2026-11')?.lateFee

    expect(feeAfter([november])).toBeNull()
    expect(feeAfter([november, fee])).toEqual({
      status: 'due',
      amountCents: 5000,
    })
    expect(feeAfter([november, fee, payment])?.status).toBe('paid')
  })

  it('charges coming rent until the end of next year or of the lease', () => {
    const last = (lastDay: string | null) =>
      history([november, december], {
        leases: [{ ...lease, lastDay }],
      }).months.at(-1)?.month

    expect(last(null)).toBe('2027-12')
    expect(last('2027-02-28')).toBe('2027-02')
  })
})
