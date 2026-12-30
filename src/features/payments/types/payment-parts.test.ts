import { expect, it } from 'vitest'
import type { PaidCharge } from '../../ledger/types/rent-history'
import { paymentParts } from './payment-parts'

const rent: PaidCharge = {
  type: 'rent',
  month: '2026-12',
  date: '2026-12-01',
  note: null,
  amountCents: 60_000,
}

it('lists what a payment paid, and what is left of it', () => {
  const parts = (cents: number) => paymentParts(cents, [rent], '2026-12-21')
  const december = { label: 'December rent', amountCents: 60_000 }

  expect(parts(60_000)).toEqual([december])
  expect(parts(65_000)).toEqual([
    december,
    { label: 'Credit, not used yet', amountCents: 5_000 },
  ])
})
