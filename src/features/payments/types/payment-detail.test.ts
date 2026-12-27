import { describe, expect, it } from 'vitest'
import type { LedgerEntry } from '../../../../worker/api/schemas/ledger'
import { appliedChargeDescription } from './payment-detail'

const rent: LedgerEntry = {
  type: 'rent',
  id: null,
  month: '2026-11',
  date: '2026-11-01',
  amountCents: 185000,
  balanceAfterCents: 185000,
  status: 'active',
  method: null,
  note: null,
}

describe('appliedChargeDescription', () => {
  it('says the payment covered the whole charge', () => {
    expect(
      appliedChargeDescription({
        charge: rent,
        appliedCents: 185000,
        remainingCents: 0,
      }),
    ).toBe('Paid in full by this payment')
  })

  it('says the payment finished a charge an earlier payment started', () => {
    expect(
      appliedChargeDescription({
        charge: rent,
        appliedCents: 85000,
        remainingCents: 0,
      }),
    ).toBe('Rest paid by this payment')
  })

  it('says the charge is still partly owed', () => {
    expect(
      appliedChargeDescription({
        charge: rent,
        appliedCents: 100000,
        remainingCents: 85000,
      }),
    ).toBe('Partly paid by this payment')
  })
})
