import { describe, expect, it } from 'vitest'
import { formatCents } from '../../../utils/currency'
import type { LedgerEntry } from './ledger-entry'
import { monthStatement } from './month-statement'
import { rentHistory } from './rent-history'
import type { Statement } from './statement'

const rules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 5000,
  lateFeeUnit: 'cents',
} as const

const entry = (
  type: LedgerEntry['type'],
  date: string,
  dollars: number,
  more: Partial<LedgerEntry> = {},
) =>
  ({
    type,
    id: type === 'rent' ? null : `${type} ${date}`,
    date,
    month: date.slice(0, 7),
    amountCents: dollars * 100,
    status: 'active',
    method: type === 'payment' ? 'zelle' : null,
    note: null,
    ...more,
  }) as LedgerEntry

const sheet = (rows: LedgerEntry[], month: string, today = '2026-12-21') => {
  const leases = [
    { rentCents: 100000, dueDay: 1, firstDay: '2026-11-01', lastDay: null },
  ]
  const history = rentHistory({ rows, leases, rules, today })
  const statement = { ...history, rows, tenant: { today } } as Statement
  const details = monthStatement(statement, month)
  return (
    details && {
      status: details.statusText,
      lines: details.lines.map(
        ({ label, note, amountCents }) =>
          `${label} | ${note} | ${formatCents(amountCents)}`,
      ),
      total: `${details.total.label} ${formatCents(details.total.amountCents)}`,
      canPay: details.canPay,
    }
  )
}

const december = entry('rent', '2026-12-01', 1000)

describe('monthStatement', () => {
  it('lists the rent first, then the payment and the fee as they came', () => {
    const rows = [
      december,
      entry('payment', '2026-12-05', 600),
      entry('lateFee', '2026-12-07', 50),
      entry('charge', '2026-12-08', 80, { note: 'Lock' }),
    ]
    expect(sheet(rows, '2026-12')).toEqual({
      status: 'Part paid',
      lines: [
        'December rent | Due Dec 1 | $1,000',
        'Zelle payment | Dec 5 | −$600',
        'Late fee | Added Dec 7 | $50',
      ],
      total: 'Still owed $450',
      canPay: true,
    })
  })

  it('says that one payment covered the rent and the fee', () => {
    const rows = [
      december,
      entry('lateFee', '2026-12-07', 50),
      entry('payment', '2026-12-09', 1050, { method: 'check' }),
    ]
    expect(sheet(rows, '2026-12')).toMatchObject({
      status: 'Paid late, on the 9th',
      lines: [
        expect.any(String),
        expect.any(String),
        'Check payment | Dec 9, covered both | −$1,050',
      ],
      total: 'Still owed $0',
      canPay: false,
    })
  })

  it('says how much of a payment is for later months', () => {
    const rows = (dollars: number) => [
      december,
      entry('payment', '2026-12-01', dollars),
    ]
    expect(sheet(rows(2450), '2027-01')).toEqual({
      status: 'Paid ahead',
      lines: [
        'January rent | Due Jan 1, 2027 | $1,000',
        'Zelle payment | Paid Dec 1. $450 more goes to February | −$1,000',
      ],
      total: 'Left to pay $0',
      canPay: false,
    })
    const note = (dollars: number) =>
      sheet(rows(dollars), '2026-12')?.lines[1]?.split(' | ')[1]
    expect(note(1000)).toBe('Dec 1')
    expect(note(2450)).toBe(
      'Paid Dec 1. $1,450 more goes to January and February 2027',
    )
    expect(note(4000)).toBe(
      'Paid Dec 1. $3,000 more goes to January to March 2027',
    )
  })

  it('counts a credit for its own month', () => {
    const rows = [
      entry('rent', '2026-11-01', 1000),
      december,
      entry('payment', '2026-12-21', 300, { method: 'credit' }),
    ]
    expect(sheet(rows, '2026-12')?.lines[1]).toBe('Credit | Dec 21 | −$300')
    expect(sheet(rows, '2026-11')?.lines).toHaveLength(1)
  })

  it('shows rent that is due but not late', () => {
    const january = entry('rent', '2027-01-01', 1000)
    expect(sheet([january], '2027-01', '2027-01-03')).toMatchObject({
      status: 'Due now, late from Jan 7',
      canPay: true,
    })
  })

  it('has nothing for a month without rent', () => {
    expect(sheet([december], '2026-10')).toBeUndefined()
  })
})
