import { expect, it } from 'vitest'
import { lateFeeTerms, leaseTerm, leaseToShow } from './lease-details'

const today = '2026-12-21'
const lease = (firstDay: string, lastDay: string | null) => ({
  rentCents: 155000,
  dueDay: 1,
  firstDay,
  lastDay,
})
const last = lease('2025-01-01', '2025-12-31')
const current = lease('2026-01-01', '2027-02-28')
const next = lease('2027-03-01', null)

it('shows the lease of today, then the next one, then the last one', () => {
  expect(leaseToShow([next, current, last], today)).toBe(current)
  expect(leaseToShow([next, last], today)).toBe(next)
  expect(leaseToShow([last], today)).toBe(last)
  expect(leaseToShow([], today)).toBeUndefined()
})

it('says when a lease starts or ends', () => {
  expect(leaseTerm(last, today)).toBe('Ended Dec 31, 2025')
  expect(leaseTerm(current, today)).toBe('Ends Feb 28, 2027')
  expect(leaseTerm(next, today)).toBe('Starts Mar 1, 2027')
  expect(leaseTerm({ ...current, lastDay: null }, today)).toBe('No end date')
})

it('says after how many days of grace the late fee comes', () => {
  const rules = {
    paymentOrder: 'rentFirst',
    gracePeriodDays: 5,
    lateFeeAmount: 5000,
    lateFeeUnit: 'cents',
  } as const

  expect(lateFeeTerms(rules)).toBe('$50 after 5 days of grace')
  expect(
    lateFeeTerms({
      ...rules,
      gracePeriodDays: 1,
      lateFeeAmount: 550,
      lateFeeUnit: 'basisPoints',
    }),
  ).toBe('5.5% after 1 day of grace')
  expect(lateFeeTerms({ ...rules, gracePeriodDays: 0 })).toBe(
    '$50 after the due date',
  )
  expect(lateFeeTerms({ ...rules, lateFeeAmount: 0 })).toBe('None')
})
