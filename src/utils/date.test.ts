import { describe, expect, it } from 'vitest'
import { addDays, formatDate } from './date'

describe('formatDate', () => {
  it('formats the calendar day without shifting time zones', () => {
    expect(formatDate('2027-01-01')).toBe('Jan 1, 2027')
  })
})

describe('addDays', () => {
  it('moves across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28')
  })

  it('handles leap days', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
  })
})
