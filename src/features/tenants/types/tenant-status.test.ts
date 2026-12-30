import { expect, it } from 'vitest'
import { tenantStatus } from './tenant-status'

it('tells how a tenant stands from what they paid and owe', () => {
  const status = (paidCents: number, balanceCents: number, isLate = false) =>
    tenantStatus({
      rentCents: 160000,
      startsOn: null,
      paidCents,
      balanceCents,
      isLate,
    })

  expect(status(160000, 0)).toBe('paid')
  expect(status(160000, -50000)).toBe('paidAhead')
  expect(status(95000, 65000, true)).toBe('partPaid')
  expect(status(0, 150000, true)).toBe('late')
  expect(status(0, 150000)).toBe('due')
})

it('only says that no rent is set when nothing is owed or in credit', () => {
  const status = (balanceCents: number) =>
    tenantStatus({
      rentCents: null,
      startsOn: null,
      paidCents: 0,
      balanceCents,
      isLate: true,
    })

  expect(status(0)).toBe('noRent')
  expect(status(5000)).toBe('late')
  expect(status(-5000)).toBe('paidAhead')
})

it('says that rent starts later until something is owed or paid', () => {
  const status = (balanceCents: number) =>
    tenantStatus({
      rentCents: 0,
      startsOn: '2027-01-01',
      paidCents: 0,
      balanceCents,
      isLate: false,
    })

  expect(status(0)).toBe('startsLater')
  expect(status(5000)).toBe('due')
  expect(status(-5000)).toBe('paidAhead')
})
