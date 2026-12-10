import { describe, expect, it } from 'vitest'
import type { Lease } from '../../../../worker/api/schemas/leases'
import {
  earliestChangeDay,
  toLeaseDraft,
  toLeaseTerms,
  toSlotDraft,
} from './lease-draft'
import { gapBetween, slotBefore } from './lease-slot'

const lease: Lease = {
  id: 'lse_1',
  tenantId: 'ten_1',
  rentCents: 100000,
  dueDay: 5,
  firstDay: '2026-01-01',
  lastDay: null,
  closedByLeaseId: null,
  createdAt: '2026-01-01T00:00:00.000Z',
}

describe('earliestChangeDay', () => {
  it('is the day after an open-ended lease starts', () => {
    expect(earliestChangeDay(lease)).toBe('2026-01-02')
  })

  it('is the day after a lease with an end date ends', () => {
    expect(earliestChangeDay({ ...lease, lastDay: '2027-06-30' })).toBe(
      '2027-07-01',
    )
  })
})

describe('toLeaseDraft', () => {
  it('starts a new lease today with no rent', () => {
    expect(toLeaseDraft(null, '2026-12-09')).toEqual({
      rent: '',
      dueDay: 1,
      firstDay: '2026-12-09',
      lastDay: '',
    })
  })

  it('prefills a change with the current terms from today', () => {
    expect(toLeaseDraft(lease, '2026-12-09')).toEqual({
      rent: '1000',
      dueDay: 5,
      firstDay: '2026-12-09',
      lastDay: '',
    })
  })

  it('moves the change to the earliest day the lease allows', () => {
    expect(toLeaseDraft(lease, '2026-01-01').firstDay).toBe('2026-01-02')
  })

  it('follows a lease with an end date, leaving the new one ongoing', () => {
    expect(
      toLeaseDraft({ ...lease, lastDay: '2027-06-30' }, '2026-12-09'),
    ).toMatchObject({ firstDay: '2027-07-01', lastDay: '' })
  })
})

describe('toSlotDraft', () => {
  it('keeps only the due day before the oldest lease', () => {
    expect(toSlotDraft(slotBefore(lease))).toEqual({
      rent: '',
      dueDay: 5,
      firstDay: '',
      lastDay: '',
    })
  })

  it('continues the previous terms from the start of a gap', () => {
    const previous = { ...lease, lastDay: '2026-03-31' }
    const next = { ...lease, id: 'lse_2', dueDay: 1, firstDay: '2026-05-01' }
    expect(toSlotDraft(gapBetween(previous, next)!)).toEqual({
      rent: '1000',
      dueDay: 5,
      firstDay: '2026-04-01',
      lastDay: '',
    })
  })
})

describe('toLeaseTerms', () => {
  it('converts rent to cents and an empty end date to null', () => {
    expect(
      toLeaseTerms({
        rent: '1250.5',
        dueDay: 3,
        firstDay: '2026-12-09',
        lastDay: '',
      }),
    ).toEqual({
      rentCents: 125050,
      dueDay: 3,
      firstDay: '2026-12-09',
      lastDay: null,
    })
  })

  it('survives the round trip through the draft', () => {
    const ending = { ...lease, lastDay: '2027-06-30' }
    const draft = toLeaseDraft(ending, '2026-12-09')
    expect(toLeaseTerms({ ...draft, lastDay: '2028-06-30' })).toEqual({
      rentCents: 100000,
      dueDay: 5,
      firstDay: '2027-07-01',
      lastDay: '2028-06-30',
    })
  })
})
