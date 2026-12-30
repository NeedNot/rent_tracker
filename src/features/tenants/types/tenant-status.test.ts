import { expect, it } from 'vitest'
import { tenantStatus } from './tenant-status'

it('tells how a tenant stands from what they paid and owe', () => {
  const status = (paidCents: number, balanceCents: number, isLate = false) =>
    tenantStatus({ rentCents: 160000, paidCents, balanceCents, isLate })

  expect(status(160000, 0)).toBe('paid')
  expect(status(160000, -50000)).toBe('paidAhead')
  expect(status(95000, 65000, true)).toBe('partPaid')
  expect(status(0, 150000, true)).toBe('late')
  expect(status(0, 150000)).toBe('due')
})

it('only says that no rent is set when nothing is owed or in credit', () => {
  const status = (balanceCents: number) =>
    tenantStatus({ rentCents: null, paidCents: 0, balanceCents, isLate: true })

  expect(status(0)).toBe('noRent')
  expect(status(5000)).toBe('late')
  expect(status(-5000)).toBe('paidAhead')
})
