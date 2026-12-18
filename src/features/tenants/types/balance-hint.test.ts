import { describe, expect, it } from 'vitest'
import { balanceHint, balanceSubtitle } from './balance-hint'

describe('balanceHint', () => {
  it('says what the tenant owes, has in credit, or that they are paid up', () => {
    expect(balanceHint('Unit 2', 12_500)).toBe(
      'After this, Unit 2 owes $125.00.',
    )
    expect(balanceHint('Unit 2', -5_000)).toBe(
      'After this, Unit 2 has $50.00 in credit.',
    )
    expect(balanceHint('Unit 2', 0)).toBe('After this, Unit 2 is paid up.')
  })
})

describe('balanceSubtitle', () => {
  it('adds what the tenant owes only when the balance is positive', () => {
    expect(balanceSubtitle('Unit 2', 12_500)).toBe('Unit 2 · Owes $125.00')
    expect(balanceSubtitle('Unit 2', 0)).toBe('Unit 2')
    expect(balanceSubtitle('Unit 2', -5_000)).toBe('Unit 2')
  })
})
