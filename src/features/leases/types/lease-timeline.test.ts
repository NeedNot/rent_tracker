import { expect, it } from 'vitest'
import { leaseTimeline } from './lease-timeline'

const base = { tenantId: 't', createdAt: '', closedByLeaseId: null }
const first = {
  ...base,
  id: 'a',
  rentCents: 147500,
  dueDay: 5,
  firstDay: '2024-01-01',
  lastDay: '2024-12-31',
}
const second = {
  ...base,
  id: 'b',
  rentCents: 155000,
  dueDay: 1,
  firstDay: '2025-03-01',
  lastDay: '2027-02-28',
}
const today = '2026-12-21'

it('lists the leases, their dates and the gap between them', () => {
  const items = leaseTimeline([first, second], today, '/edit')
  expect(items).toMatchObject([
    { type: 'date', date: '2027-02-28', label: 'Lease ends' },
    { type: 'lease', note: 'Due the 1st, 2 months left', current: true },
    { type: 'date', date: '2025-03-01', label: 'Lease started' },
    {
      type: 'gap',
      note: '2 months, nothing was charged',
      to: '/edit?add=2025-01',
    },
    { type: 'date', date: '2024-12-31', label: 'Lease ended' },
    { type: 'lease', note: 'Due the 5th', progress: 1, to: '/edit?lease=a' },
    { type: 'date', date: '2024-01-01', label: 'Lease started' },
  ])
})

it('asks for an end date, and shows one date between leases without a gap', () => {
  const next = { ...second, id: 'c', firstDay: '2027-03-01', lastDay: null }
  expect(leaseTimeline([second, next], today, '/edit')).toMatchObject([
    { type: 'openEnd' },
    { type: 'lease', id: 'c', progress: 0, current: false },
    { type: 'date', date: '2027-03-01', label: 'Lease starts' },
    { type: 'lease', id: 'b' },
    { type: 'date', date: '2025-03-01' },
  ])
})
