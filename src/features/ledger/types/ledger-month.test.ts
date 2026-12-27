import { describe, expect, it } from 'vitest'
import type { LedgerEntry } from '../../../../worker/api/schemas/ledger'
import { groupLedgerByMonth } from './ledger-month'

const row = (
  type: LedgerEntry['type'],
  date: string,
  balanceAfterCents: number,
): LedgerEntry => ({
  type,
  id: type === 'payment' ? `pay_${date}` : null,
  month: date.slice(0, 7),
  date,
  amountCents: 100000,
  balanceAfterCents,
  status: 'active',
  method: type === 'payment' ? 'zelle' : null,
  note: null,
})

const octRent = row('rent', '2026-10-01', 100000)
const octPayment = row('payment', '2026-10-03', 0)
const novRent = row('rent', '2026-11-01', 100000)
const rows = [octRent, octPayment, novRent]

describe('groupLedgerByMonth', () => {
  it('puts the newest month and entry first', () => {
    expect(groupLedgerByMonth(rows, 'all')).toEqual([
      { month: '2026-11', balanceCents: 100000, rows: [novRent] },
      { month: '2026-10', balanceCents: 0, rows: [octPayment, octRent] },
    ])
  })

  it('keeps the month-end balance when the filter hides that entry', () => {
    expect(groupLedgerByMonth(rows, 'charges')).toContainEqual({
      month: '2026-10',
      balanceCents: 0,
      rows: [octRent],
    })
  })

  it('drops months with nothing left after filtering', () => {
    expect(groupLedgerByMonth(rows, 'payments')).toEqual([
      { month: '2026-10', balanceCents: 0, rows: [octPayment] },
    ])
  })

  it('returns no months for an empty ledger', () => {
    expect(groupLedgerByMonth([], 'all')).toEqual([])
  })
})
