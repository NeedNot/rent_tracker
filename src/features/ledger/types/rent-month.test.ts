import { describe, expect, it } from 'vitest'
import {
  calendarYear,
  firstMonthToShow,
  monthStory,
  monthToShowIn,
  rentMonthStatus,
  yearSummary,
  type RentMonth,
} from './rent-month'

const today = '2026-12-21'

// $1,000 due the 1st, late from the 7th
const rent = (month: string, more: Partial<RentMonth> = {}): RentMonth => ({
  month,
  rentCents: 100000,
  paidCents: 0,
  creditCents: 0,
  dueOn: `${month}-01`,
  lateOn: `${month}-07`,
  paidOn: null,
  lateFee: null,
  ...more,
})
const paid = (month: string, paidOn: string, more = {}) =>
  rent(month, { paidCents: 100000, paidOn, ...more })

describe('a month of rent', () => {
  it.each([
    [
      paid('2026-12', '2026-11-28'),
      'paid',
      'Nov 28',
      'Paid in full on Nov 28, 3 days early.',
    ],
    [
      paid('2026-12', '2026-12-01'),
      'paid',
      'Dec 1',
      'Paid in full on Dec 1, the day it was due.',
    ],
    [
      paid('2026-12', '2026-12-06'),
      'paid',
      'Dec 6',
      'Paid in full on Dec 6, 5 days after it was due.',
    ],
    [
      paid('2026-12', '2026-12-07'),
      'paidLate',
      'Late 7th',
      'Paid in full on Dec 7, 6 days late.',
    ],
    [
      paid('2026-11', '2026-12-02'),
      'paidLate',
      'Late Dec',
      'Paid in full on Dec 2, 31 days late.',
    ],
    [
      rent('2026-12'),
      'late',
      'Late',
      'Nothing paid of $1,000 rent, 20 days late.',
    ],
    [
      rent('2026-12', { lateOn: '2026-12-26' }),
      'due',
      'Due 1st',
      '$1,000 rent was due Dec 1. It turns late on Dec 26 if it isn’t paid.',
    ],
    [
      paid('2027-01', '2026-12-01'),
      'paidAhead',
      'Ahead',
      'Already covered by the payment on Dec 1.',
    ],
    [
      rent('2027-01'),
      'upcoming',
      'Due 1st',
      '$1,000 rent is due on Jan 1, 2027.',
    ],
  ] as const)('is told apart: %#', (month, status, caption, story) => {
    expect(rentMonthStatus(month, today)).toBe(status)
    const year = Number(month.month.slice(0, 4))
    expect(
      calendarYear(year, [month], today).find((m) => m.month === month.month),
    ).toMatchObject({ status, caption })
    expect(monthStory(month, today)).toBe(story)
  })

  it('says what is left and what the late fee is', () => {
    const part = rent('2026-12', { paidCents: 60000, paidOn: '2026-12-05' })

    expect(
      monthStory(
        { ...part, lateFee: { status: 'due', amountCents: 5000 } },
        today,
      ),
    ).toBe('$600 of $1,000 rent paid, $400 left. Separate late fee: $50 due.')
    expect(monthStory(undefined, today)).toBe('No rent for this month.')
  })
})

describe('yearSummary', () => {
  it('counts the months paid on time, without one that still can be', () => {
    const months = [
      paid('2026-10', '2026-10-01'),
      paid('2026-11', '2026-11-20'),
      rent('2026-12', { lateOn: '2026-12-26' }),
    ]

    expect(yearSummary(2026, months, today)).toBe('1 of 2 on time')
  })

  it('counts the months paid in full in a year to come', () => {
    const part = rent('2027-02', { paidCents: 45000, paidOn: '2026-12-01' })
    const months = [paid('2027-01', '2026-12-01'), part]

    expect(yearSummary(2027, months, today)).toBe('1 paid ahead')
    expect(yearSummary(2027, [part], today)).toBeUndefined()
  })
})

describe('the month to show', () => {
  it('is where the credit starts, or else this month', () => {
    const months = [rent('2026-11'), rent('2026-12'), rent('2027-01')]

    expect(firstMonthToShow(months, today)).toBe('2026-12')
    expect(
      firstMonthToShow([...months, paid('2027-02', '2026-12-05')], today),
    ).toBe('2027-02')
  })

  it('is the nearest one with rent outside the lease', () => {
    expect(firstMonthToShow([rent('2027-02'), rent('2027-03')], today)).toBe(
      '2027-02',
    )
    expect(firstMonthToShow([rent('2026-08'), rent('2026-09')], today)).toBe(
      '2026-09',
    )
  })

  it('stays close to today in another year', () => {
    const months = [rent('2025-10'), rent('2025-11'), rent('2027-02')]

    expect(monthToShowIn(2025, months, today)).toBe('2025-11')
    expect(monthToShowIn(2026, months, today)).toBe('2026-12')
    expect(monthToShowIn(2027, months, today)).toBe('2027-02')
  })
})
