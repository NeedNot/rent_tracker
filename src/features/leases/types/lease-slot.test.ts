import { describe, expect, it } from 'vitest'
import type { Lease } from '../../../../worker/api/schemas/leases'
import { gapBetween, slotBefore } from './lease-slot'

const lease: Lease = {
  id: 'lse_1',
  tenantId: 'ten_1',
  rentCents: 100000,
  dueDay: 5,
  firstDay: '2026-01-01',
  lastDay: '2026-03-31',
  closedByLeaseId: null,
  createdAt: '2026-01-01T00:00:00.000Z',
}

describe('slotBefore', () => {
  it('ends the day before the oldest lease and has no start', () => {
    expect(slotBefore(lease)).toEqual({
      firstDay: null,
      lastDay: '2025-12-31',
      previous: null,
      next: lease,
    })
  })
})

describe('gapBetween', () => {
  it('covers the days between one lease ending and the next starting', () => {
    const next = { ...lease, id: 'lse_2', firstDay: '2026-05-01' }
    expect(gapBetween(lease, next)).toEqual({
      firstDay: '2026-04-01',
      lastDay: '2026-04-30',
      previous: lease,
      next,
    })
  })

  it('finds a single missing day', () => {
    const next = { ...lease, id: 'lse_2', firstDay: '2026-04-02' }
    expect(gapBetween(lease, next)).toMatchObject({
      firstDay: '2026-04-01',
      lastDay: '2026-04-01',
    })
  })

  it('is null when the next lease starts the day after', () => {
    const next = { ...lease, id: 'lse_2', firstDay: '2026-04-01' }
    expect(gapBetween(lease, next)).toBeNull()
  })

  it('is null when the previous lease is open-ended', () => {
    const next = { ...lease, id: 'lse_2', firstDay: '2026-05-01' }
    expect(gapBetween({ ...lease, lastDay: null }, next)).toBeNull()
  })
})
