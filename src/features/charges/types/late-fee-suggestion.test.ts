import { expect, it } from 'vitest'
import type { RentMonth } from '../../ledger/types/rent-month'
import { lateFeeToSuggest } from './late-fee-suggestion'

const today = '2026-12-21'
const rules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 500,
  lateFeeUnit: 'basisPoints',
} as const

const unpaid = (month: string, more: Partial<RentMonth> = {}): RentMonth => ({
  month,
  rentCents: 185000,
  paidCents: 0,
  dueOn: `${month}-01`,
  lateOn: `${month}-07`,
  paidOn: null,
  lateFee: null,
  ...more,
})

it('asks about the oldest late month without a fee', () => {
  const waived = unpaid('2026-10', {
    lateFee: { status: 'waived', amountCents: 5000 },
  })
  const months = [waived, unpaid('2026-11'), unpaid('2026-12')]

  expect(lateFeeToSuggest(months, rules, [], today)?.month).toBe('2026-11')
  expect(lateFeeToSuggest(months, rules, ['2026-11'], today)).toEqual({
    month: '2026-12',
    amountCents: 9250,
    question: 'December is 20 days late. Add the $92.50 late fee?',
  })
})

it('asks nothing without a late month or a fee to add', () => {
  const inGrace = unpaid('2026-12', { lateOn: '2026-12-22' })
  const paid = unpaid('2026-12', { paidCents: 185000 })

  expect(lateFeeToSuggest([inGrace, paid], rules, [], today)).toBeUndefined()
  expect(
    lateFeeToSuggest(
      [unpaid('2026-12')],
      { ...rules, lateFeeAmount: 0 },
      [],
      today,
    ),
  ).toBeUndefined()
})
