import { describe, expect, it } from 'vitest'
import type { TenantRules } from '../../../../worker/db/schema'
import { lateFeeCents } from './late-fee'

const rules = (
  lateFeeAmount: number,
  lateFeeUnit: TenantRules['lateFeeUnit'],
): TenantRules => ({
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount,
  lateFeeUnit,
})

describe('lateFeeCents', () => {
  it('uses a flat fee as is', () => {
    expect(lateFeeCents(rules(5_000, 'cents'), 150_000)).toBe(5_000)
  })

  it('takes a percent of the rent, rounded to the cent', () => {
    expect(lateFeeCents(rules(500, 'basisPoints'), 150_000)).toBe(7_500)
    expect(lateFeeCents(rules(125, 'basisPoints'), 99_999)).toBe(1_250)
    expect(lateFeeCents(rules(500, 'basisPoints'), 0)).toBe(0)
  })
})
