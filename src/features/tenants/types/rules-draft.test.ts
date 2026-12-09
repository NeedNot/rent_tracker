import { describe, expect, it } from 'vitest'
import type { TenantRules } from '../../../../worker/db/schema'
import { toRulesDraft, toTenantRules } from './rules-draft'

const rules: TenantRules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 3,
  lateFeeAmount: 2550,
  lateFeeUnit: 'cents',
}

describe('toRulesDraft', () => {
  it('shows a late fee of 0 as an empty string', () => {
    expect(toRulesDraft({ ...rules, lateFeeAmount: 0 }).lateFee).toBe('')
  })

  it('converts the late fee from hundredths', () => {
    expect(toRulesDraft(rules).lateFee).toBe('25.50')
  })
})

describe('toTenantRules', () => {
  it('converts the late fee to hundredths', () => {
    expect(toTenantRules({ ...toRulesDraft(rules), lateFee: '25.50' })).toEqual(
      rules,
    )
  })

  it('treats an empty late fee as 0', () => {
    expect(toTenantRules({ ...toRulesDraft(rules), lateFee: '' })).toEqual({
      ...rules,
      lateFeeAmount: 0,
    })
  })

  it('survives the round trip through the draft', () => {
    expect(toTenantRules(toRulesDraft(rules))).toEqual(rules)
    const free = {
      ...rules,
      lateFeeAmount: 0,
      lateFeeUnit: 'basisPoints' as const,
    }
    expect(toTenantRules(toRulesDraft(free))).toEqual(free)
  })
})
