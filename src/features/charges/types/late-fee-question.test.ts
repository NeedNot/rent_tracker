import { expect, it } from 'vitest'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { RentMonth } from '../../ledger/types/rent-month'
import {
  lateFeeQuestion,
  lateFeesInDoubt,
  type LateFeeAnswer,
} from './late-fee-question'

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
  creditCents: 0,
  dueOn: `${month}-01`,
  lateOn: `${month}-07`,
  paidOn: null,
  lateFee: null,
  ...more,
})

const fee = (month: string) =>
  ({
    type: 'lateFee',
    id: `chg_${month}`,
    status: 'active',
    month,
    date: `${month}-07`,
    amountCents: 5000,
  }) as LedgerEntry

const input = (
  months: RentMonth[],
  { rows = [] as LedgerEntry[], answers = [] as LateFeeAnswer[] } = {},
) => ({ months, rows, answers, rules, today })

it('asks to add a fee for the oldest late month without one', () => {
  const withFee = unpaid('2026-10', {
    lateFee: { status: 'paid', amountCents: 5000 },
  })
  const months = [withFee, unpaid('2026-11'), unpaid('2026-12')]

  expect(lateFeeQuestion(input(months))?.month).toBe('2026-11')
  expect(
    lateFeeQuestion(
      input(months, { answers: [{ kind: 'add', month: '2026-11' }] }),
    ),
  ).toEqual({
    kind: 'add',
    month: '2026-12',
    amountCents: 9250,
    text: 'December is 20 days late. Add the $92.50 late fee?',
  })
})

it('asks nothing without a late month or a fee to add', () => {
  const inGrace = unpaid('2026-12', { lateOn: '2026-12-22' })
  const paid = unpaid('2026-12', { paidCents: 185000 })

  expect(lateFeeQuestion(input([inGrace, paid]))).toBeUndefined()
  expect(
    lateFeeQuestion({
      ...input([unpaid('2026-12')]),
      rules: { ...rules, lateFeeAmount: 0 },
    }),
  ).toBeUndefined()
})

it('asks to remove the fee of a month that was paid on time', () => {
  const paid = (paidOn: string) => [
    unpaid('2026-12', { paidCents: 185000, paidOn }),
  ]
  const rows = [fee('2026-12')]

  expect(lateFeeQuestion(input(paid('2026-12-06'), { rows }))).toEqual({
    kind: 'remove',
    month: '2026-12',
    amountCents: 5000,
    chargeId: 'chg_2026-12',
    chargedOn: '2026-12-07',
    text: 'December rent was paid on time. Remove the $50 late fee?',
  })
  expect(lateFeesInDoubt(input(paid('2026-12-07'), { rows }))).toEqual([])
})

it('asks to remove a fee once the leases changed under it', () => {
  const rows = [fee('2026-12')]
  const text = (months: RentMonth[]) =>
    lateFeeQuestion(input(months, { rows }))?.text

  expect(text([])).toBe(
    'December has no rent anymore. Remove the $50 late fee?',
  )
  // due on the 20th from now on
  expect(
    text([unpaid('2026-12', { dueOn: '2026-12-20', lateOn: '2026-12-26' })]),
  ).toBe('December rent isn’t late anymore. Remove the $50 late fee?')
})

it('doesn’t doubt a fee that was kept', () => {
  const months = [
    unpaid('2026-12', { paidCents: 185000, paidOn: '2026-12-05' }),
  ]
  const answers = [{ kind: 'remove', month: '2026-12' } as const]

  expect(
    lateFeesInDoubt(input(months, { rows: [fee('2026-12')], answers })),
  ).toEqual([])
})
