import { describe, expect, it } from 'vitest'
import { formatBalance, formatCents, formatCentsAmount } from './currency'

describe('formatCents', () => {
  it('drops the cents of whole amounts only', () => {
    expect(formatCents(1140000)).toBe('$11,400')
    expect(formatCents(155050)).toBe('$1,550.50')
    expect(formatCents(0)).toBe('$0')
  })

  it('writes negative amounts with a real minus sign', () => {
    expect(formatCents(-95000)).toBe('−$950')
  })
})

describe('formatCentsAmount', () => {
  it('groups dollars and keeps two decimals without a symbol', () => {
    expect(formatCentsAmount(100000)).toBe('1,000.00')
    expect(formatCentsAmount(5)).toBe('0.05')
  })
})

describe('formatBalance', () => {
  it('words a balance as owed, credit or settled', () => {
    expect(formatBalance(192500)).toBe('Owes $1,925')
    expect(formatBalance(-5000)).toBe('Credit $50')
    expect(formatBalance(0)).toBe('Settled')
  })
})
