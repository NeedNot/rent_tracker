import { expect, it } from 'vitest'
import type { RentMonth } from '../../ledger/types/rent-month'
import {
  chargeAmount,
  chargeErrors,
  lateFeeMonths,
  newChargeDraft,
  toNewCharge,
} from './charge-draft'

const today = '2026-12-21'
const rules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 500,
  lateFeeUnit: 'basisPoints',
} as const

const month = (name: string, more: Partial<RentMonth> = {}): RentMonth => ({
  month: name,
  rentCents: 100_000,
  paidCents: 0,
  dueOn: `${name}-01`,
  lateOn: `${name}-07`,
  paidOn: null,
  lateFee: null,
  ...more,
})

const months = [
  month('2026-10', { lateFee: { status: 'paid', amountCents: 5_000 } }),
  month('2026-11', { rentCents: 120_000 }),
  month('2026-12'),
  month('2027-01'),
]
const draft = newChargeDraft(months, today)

it('offers the months that were late and have no fee, newest first', () => {
  const paid = (name: string, paidOn: string) =>
    month(name, { paidCents: 100_000, paidOn })
  expect(lateFeeMonths(months, today)).toEqual(['2026-12', '2026-11'])
  expect(
    lateFeeMonths(
      [
        paid('2025-03', '2025-03-07'),
        paid('2025-04', '2025-04-06'),
        month('2025-05', { paidCents: 50_000, paidOn: '2025-05-02' }),
        month('2026-12', { lateOn: '2026-12-22' }),
      ],
      today,
    ),
  ).toEqual(['2025-05', '2025-03'])
})

it('fills in the fee for the chosen month until it is changed', () => {
  const fee = { ...draft, kind: 'lateFee' } as const
  expect(chargeAmount(fee, months, rules)).toBe(5_000)
  expect(chargeAmount({ ...fee, month: '2026-11' }, months, rules)).toBe(6_000)
  expect(chargeAmount({ ...fee, feeCents: null }, months, rules)).toBeNull()
  expect(chargeAmount({ ...fee, month: null }, months, rules)).toBeNull()
})

it('asks what a charge is for, but not for a late fee', () => {
  expect(chargeErrors(draft, 5_000, today).note).toBeDefined()
  expect(
    chargeErrors({ ...draft, kind: 'lateFee', chargedOn: null }, 5_000, today),
  ).toEqual({ note: undefined, amount: undefined, chargedOn: undefined })
})

it('makes the charge to send', () => {
  const other = { ...draft, note: ' Broken window ', chargedOn: '2026-12-02' }
  expect(toNewCharge(draft, 5_000, today)).toBeFalsy()
  expect(toNewCharge(other, 12_000, today)).toEqual({
    type: 'charge',
    amountCents: 12_000,
    chargedOn: '2026-12-02',
    note: 'Broken window',
  })
  expect(toNewCharge({ ...other, kind: 'lateFee' }, 5_000, today)).toEqual({
    type: 'lateFee',
    amountCents: 5_000,
    chargedOn: today,
    forMonth: '2026-12',
  })
})
