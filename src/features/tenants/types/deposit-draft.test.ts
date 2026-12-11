import { describe, expect, it } from 'vitest'
import { toDepositCents, toDepositDraft } from './deposit-draft'

describe('toDepositDraft', () => {
  it('shows no deposit as an empty string', () => {
    expect(toDepositDraft(null)).toBe('')
  })

  it('converts the deposit from hundredths', () => {
    expect(toDepositDraft(150050)).toBe('1500.50')
  })
})

describe('toDepositCents', () => {
  it('turns an empty draft into null', () => {
    expect(toDepositCents('')).toBeNull()
  })

  it('converts the deposit to hundredths', () => {
    expect(toDepositCents('1500.50')).toBe(150050)
  })
})
