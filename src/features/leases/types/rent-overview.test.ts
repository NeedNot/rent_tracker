import { describe, expect, it } from 'vitest'
import type { Lease } from '../../../../worker/api/schemas/leases'
import { leaseSentence, rentOverview } from './rent-overview'

const today = '2026-12-21'

const lease = (
  id: string,
  firstDay: string,
  lastDay: string | null,
  rentCents = 155_000,
) => ({ id, firstDay, lastDay, rentCents, dueDay: 1 }) as Lease

const current = lease('now', '2025-03-01', '2027-02-28')
const overview = (...leases: Lease[]) => rentOverview(leases, today, '/edit')

describe('rentOverview', () => {
  it('changes the rent from next month and renews after the lease', () => {
    expect(overview(current)).toEqual({
      lease: current,
      coming: [],
      changeRent: '/edit?add=2027-01',
      second: { label: 'Renew lease', to: '/edit?add=2027-03' },
    })
  })

  it('shows a change that is coming, and has nothing to renew after it', () => {
    const next = lease('next', '2027-03-01', null, 160_000)
    expect(overview(next, current)).toMatchObject({
      lease: current,
      coming: [
        {
          label: 'From Mar 1, 2027',
          note: 'Due the 1st, no end date',
          amount: '$1,600',
        },
      ],
      second: { label: 'Edit dates', to: '/edit?lease=now' },
    })
  })

  it('changes a lease that hasn’t started itself', () => {
    expect(overview(lease('new', '2027-01-01', null))).toMatchObject({
      coming: [],
      changeRent: '/edit?lease=new',
    })
  })

  it('has nothing to say without a lease', () => {
    expect(overview()).toBeUndefined()
  })
})

it('says when rent is due, when it is late, and until when', () => {
  const sentence = (terms: Lease, grace = 5) =>
    leaseSentence(terms, grace, today)

  expect(sentence(current)).toBe(
    'Due the 1st, late after 5 days of grace. Lease ends Feb 28, 2027.',
  )
  expect(sentence(lease('a', '2025-03-01', '2026-12-20'), 1)).toBe(
    'Due the 1st, late after 1 day of grace. Lease ended Dec 20, 2026.',
  )
  expect(sentence(lease('a', '2025-03-01', null), 0)).toBe(
    'Due the 1st, late the next day. No end date.',
  )
  expect(sentence(lease('a', '2027-01-01', null))).toMatch(
    'Lease starts Jan 1, 2027.',
  )
})
