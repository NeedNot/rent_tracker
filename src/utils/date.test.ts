import { describe, expect, it } from 'vitest'
import {
  addDays,
  addMonths,
  formatDate,
  formatDay,
  formatMonthYear,
  formatShortMonthYear,
  monthsBetween,
  progressBetween,
  recentMonths,
} from './date'

describe('formatDate', () => {
  it('formats the calendar day without shifting time zones', () => {
    expect(formatDate('2027-01-01')).toBe('Jan 1, 2027')
  })
})

describe('formatMonthYear', () => {
  it('names the month and year without shifting time zones', () => {
    expect(formatMonthYear('2027-01')).toBe('January 2027')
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

describe('formatShortMonthYear', () => {
  it('shortens the month without shifting time zones', () => {
    expect(formatShortMonthYear('2027-01')).toBe('Jan 2027')
  })
})

describe('addMonths', () => {
  it('moves across year ends in both directions', () => {
    expect(addMonths('2027-01', 1)).toBe('2027-02')
    expect(addMonths('2026-12', 1)).toBe('2027-01')
    expect(addMonths('2027-01', -13)).toBe('2025-12')
  })
})

describe('monthsBetween', () => {
  it('lists both ends and every month in between', () => {
    expect(monthsBetween('2026-11', '2027-02')).toEqual([
      '2026-11',
      '2026-12',
      '2027-01',
      '2027-02',
    ])
    expect(monthsBetween('2027-01', '2027-01')).toEqual(['2027-01'])
  })
})

describe('progressBetween', () => {
  it('measures elapsed days between start and end', () => {
    expect(progressBetween('2027-01-01', '2027-01-11', '2027-01-06')).toBe(0.5)
  })

  it('clamps dates outside the range', () => {
    expect(progressBetween('2027-01-01', '2027-01-11', '2026-12-01')).toBe(0)
    expect(progressBetween('2027-01-01', '2027-01-11', '2027-02-01')).toBe(1)
  })

  it('treats an empty range as reached once its day comes', () => {
    expect(progressBetween('2027-01-01', '2027-01-01', '2026-12-31')).toBe(0)
    expect(progressBetween('2027-01-01', '2027-01-01', '2027-01-01')).toBe(1)
  })
})

describe('recentMonths', () => {
  it('counts back from the date’s month across the year end', () => {
    expect(recentMonths('2027-02-28', 4)).toEqual([
      '2027-02',
      '2027-01',
      '2026-12',
      '2026-11',
    ])
  })
})

it('leaves out the year of a day in the current one', () => {
  expect(formatDay('2026-12-05', '2026-12-21')).toBe('Dec 5')
  expect(formatDay('2025-12-05', '2026-12-21')).toBe('Dec 5, 2025')
})
