import { describe, expect, it } from 'vitest'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { RentMonth } from '../../ledger/types/rent-month'
import { balanceSentence, chargeName } from './balance'

const today = '2026-12-21'

const payment = (date: string, more: Partial<LedgerEntry> = {}) =>
  ({
    type: 'payment',
    date,
    month: date.slice(0, 7),
    amountCents: 95000,
    status: 'active',
    ...more,
  }) as LedgerEntry

const coming = (month: string, paidDollars: number): RentMonth => ({
  month,
  rentCents: 145000,
  paidCents: paidDollars * 100,
  creditCents: 0,
  dueOn: `${month}-01`,
  lateOn: `${month}-07`,
  paidOn: null,
  lateFee: null,
})

const sentence = (balanceCents: number, more = {}) =>
  balanceSentence({
    balanceCents,
    rows: [],
    months: [],
    hasRent: true,
    today,
    ...more,
  })

describe('balanceSentence', () => {
  it('tells when money last came in while something is owed', () => {
    const bounced = payment('2026-12-09', { status: 'bounced' })

    expect(sentence(100)).toBe('Total balance. Nothing paid yet.')
    expect(sentence(100, { rows: [payment('2026-11-01'), bounced] })).toBe(
      'Total balance. Nothing paid since Nov 1.',
    )
    expect(sentence(100, { rows: [payment('2026-12-05')] })).toBe(
      'Total balance. $950 was paid on Dec 5.',
    )
  })

  it('tells the next rent when nothing is owed', () => {
    expect(sentence(0, { months: [coming('2027-01', 0)] })).toBe(
      'Nothing owed. Next rent is $1,450 on Jan 1, 2027.',
    )
    expect(sentence(0)).toBe('Nothing owed.')
    expect(sentence(0, { hasRent: false })).toBe(
      'No rent set up yet, so nothing is being charged.',
    )
  })

  it.each([
    [[450], 'Covers $450 of January 2027.'],
    [[1450], 'Covers January 2027.'],
    [[1450, 450], 'Covers January and $450 of February 2027.'],
    [[1450, 1450, 1450], 'Covers January to March 2027.'],
    [[1450, 1450, 450], 'Covers January, February and $450 of March 2027.'],
    [
      [1450, 1450, 1450, 450],
      'Covers January to March and $450 of April 2027.',
    ],
    [[], 'No rent is coming up that it could pay.'],
  ])('tells what credit covers: %j', (paid, expected) => {
    const months = paid.map((dollars, i) => coming(`2027-0${i + 1}`, dollars))

    expect(sentence(-1, { months })).toBe(expected)
  })
})

it('names late fees by month only when there are several', () => {
  const fee = (month: string) =>
    ({ type: 'lateFee', month, date: '', note: null, owedCents: 1 }) as const
  const [december, november] = [fee('2026-12'), fee('2025-11')]

  expect(chargeName(december, [december], today)).toBe('Late fee')
  expect(chargeName(november, [november, december], today)).toBe(
    'Late fee for November 2025',
  )
})
