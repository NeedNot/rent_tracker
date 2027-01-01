import { describe, expect, it } from 'vitest'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { NewPayment } from './payment-draft'
import { findRepeat, repeatWarning } from './repeat-payment'

const row = (more: Partial<LedgerEntry> = {}) =>
  ({
    type: 'payment',
    status: 'active',
    date: '2026-12-05',
    amountCents: 95_000,
    method: 'zelle',
    ...more,
  }) as LedgerEntry

const payment: NewPayment = {
  amountCents: 95_000,
  method: 'zelle',
  paidOn: '2026-12-06',
  note: null,
  forMonth: null,
}

describe('findRepeat', () => {
  it('finds the same amount within three days, the nearest first', () => {
    const near = row()
    expect(findRepeat([row({ date: '2026-12-03' }), near], payment)).toBe(near)
    expect(findRepeat([row({ date: '2026-12-09' })], payment)).toBeDefined()
    expect(findRepeat([row({ date: '2026-12-10' })], payment)).toBeUndefined()
  })

  it('finds it whichever way it was paid', () => {
    expect(findRepeat([row({ method: 'other' })], payment)).toBeDefined()
  })

  it('never takes a credit for a repeated payment', () => {
    const credit = {
      ...payment,
      method: 'credit',
      forMonth: '2026-12',
    } as const
    expect(findRepeat([row()], credit)).toBeUndefined()
    expect(findRepeat([row({ method: 'credit' })], payment)).toBeUndefined()
    expect(findRepeat([row({ method: 'credit' })], credit)).toBeDefined()
  })

  it('skips other amounts, charges, and payments that don’t count', () => {
    const rows = [
      row({ amountCents: 95_001 }),
      row({ type: 'rent' }),
      row({ status: 'bounced' }),
      row({ status: 'cancelled' }),
    ]
    expect(findRepeat(rows, payment)).toBeUndefined()
  })
})

describe('repeatWarning', () => {
  const warning = (repeat: LedgerEntry, balanceCents: number) =>
    repeatWarning({
      repeat,
      payment,
      tenantName: 'Dana Whitfield',
      balanceCents,
      today: '2026-12-21',
    })

  it('names the other payment and what saving both does', () => {
    expect(warning(row(), 65_000)).toBe(
      '$950 by Zelle is already on the statement for Dec 5, one day earlier. Saving this too leaves Dana with a $300 credit.',
    )
    expect(warning(row({ method: 'other', date: '2026-12-06' }), 95_000)).toBe(
      '$950 is already on the statement for Dec 6, the same day. Saving this too leaves Dana owing $0.',
    )
    expect(warning(row({ method: 'cash', date: '2026-12-08' }), 100_000)).toBe(
      '$950 in cash is already on the statement for Dec 8, two days later. Saving this too leaves Dana owing $50.',
    )
  })
})
