import { describe, expect, it } from 'vitest'
import { formatBalance, formatCents, formatCentsAmount } from './currency'

describe('formatCents', () => {
  it('formats cents as dollars', () => {
    expect(formatCents(123456)).toBe('$1,234.56')
  })

  it('keeps leading zero cents', () => {
    expect(formatCents(0)).toBe('$0.00')
    expect(formatCents(5)).toBe('$0.05')
  })

  it('formats negative amounts', () => {
    expect(formatCents(-1250)).toBe('-$12.50')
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
    expect(formatBalance(192500)).toBe('Owes $1,925.00')
    expect(formatBalance(-5000)).toBe('Credit $50.00')
    expect(formatBalance(0)).toBe('Settled')
  })
})
