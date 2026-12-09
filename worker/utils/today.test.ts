import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { today } from './today.ts'

describe('today', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // Los Angeles is UTC-8 in winter and UTC-7 in summer; DST in 2027 runs Mar 14 to Nov 7
  it.each([
    ['2027-03-14T07:59:59Z', '2027-03-13'],
    ['2027-03-14T08:00:00Z', '2027-03-14'],
    ['2027-03-15T06:59:59Z', '2027-03-14'],
    ['2027-03-15T07:00:00Z', '2027-03-15'],
    ['2027-11-07T06:59:59Z', '2027-11-06'],
    ['2027-11-07T07:00:00Z', '2027-11-07'],
    ['2027-11-08T07:59:59Z', '2027-11-07'],
    ['2027-11-08T08:00:00Z', '2027-11-08'],
  ])('at %s it is %s in Los Angeles', (now, date) => {
    vi.setSystemTime(now)

    expect(today('America/Los_Angeles')).toBe(date)
  })

  it('is a day ahead of UTC east of Greenwich', () => {
    vi.setSystemTime('2026-12-31T20:00:00Z')

    expect(today('Asia/Tokyo')).toBe('2027-01-01')
  })
})
