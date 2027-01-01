import { expect, it } from 'vitest'
import {
  changeLease,
  changesPast,
  hasChanges,
  laidOut,
  leaseFrom,
  nextLeaseMonth,
  removeLease,
  toLeases,
  toPlan,
  type LeasePlan,
} from './lease-plan'

const first = {
  id: 'a',
  rentCents: 147500,
  dueDay: 5,
  firstDay: '2024-01-01',
  lastDay: '2024-12-31',
}
const second = {
  id: 'b',
  rentCents: 155000,
  dueDay: 1,
  firstDay: '2025-03-01',
  lastDay: '2027-02-28',
}
const today = '2026-12-21'
const plan = toPlan([second, first])
const days = (p: LeasePlan) =>
  toLeases(p).map(({ firstDay, lastDay }) => [firstDay, lastDay])

it('changes nothing by itself', () => {
  expect(hasChanges([second, first], toLeases(plan))).toBe(false)
})

it('fills a gap with the terms of the lease before it', () => {
  const { plan: filled, key } = leaseFrom(plan, '2025-02')
  expect(laidOut(filled).find((lease) => lease.key === key)).toMatchObject({
    firstMonth: '2025-01',
    lastDay: '2025-02-28',
    rentCents: 147500,
    dueDay: 5,
    color: 3,
  })
  expect(changesPast([first, second], toLeases(filled), today)).toBe(true)
})

it('takes over the rest of a lease it lands on', () => {
  const { plan: changed } = leaseFrom(plan, '2027-01')
  expect(days(changed)).toEqual([
    ['2024-01-01', '2024-12-31'],
    ['2025-03-01', '2026-12-31'],
    ['2027-01-01', '2027-02-28'],
  ])
  expect(changesPast([first, second], toLeases(changed), today)).toBe(false)
})

it('goes on without an end after the last lease', () => {
  const month = nextLeaseMonth(plan, '2026-12')
  expect(month).toBe('2027-03')
  expect(days(leaseFrom(plan, month).plan).at(-1)).toEqual(['2027-03-01', null])
})

it('starts in the month that is pressed before the first lease, without a rent', () => {
  const { plan: added } = leaseFrom(plan, '2023-10')
  expect(laidOut(added)[0]).toMatchObject({
    firstMonth: '2023-10',
    lastDay: '2023-12-31',
    rentCents: null,
    dueDay: 5,
  })
})

it('selects a lease that already starts there', () => {
  expect(leaseFrom(plan, '2025-03')).toEqual({ plan, key: 2 })
})

it('cuts into another lease, and gives the months back', () => {
  const over = changeLease(plan, 1, { lastDay: '2025-04-30' })
  expect(days(over)).toEqual([
    ['2024-01-01', '2025-04-30'],
    ['2025-05-01', '2027-02-28'],
  ])
  const back = changeLease(over, 1, { lastDay: '2024-12-31' })
  expect(hasChanges([first, second], toLeases(back))).toBe(false)
})

it('cuts a lease short that goes on behind it', () => {
  const inside = changeLease(leaseFrom(plan, '2026-05').plan, 3, {
    lastDay: '2026-06-30',
  })
  expect(days(inside).slice(1)).toEqual([
    ['2025-03-01', '2026-04-30'],
    ['2026-05-01', '2026-06-30'],
  ])
})

it('hides a lease that is covered whole', () => {
  const covered = changeLease(plan, 1, { lastDay: null })
  expect(days(covered)).toEqual([['2024-01-01', null]])
  expect(days(removeLease(covered, 1))).toEqual([['2025-03-01', '2027-02-28']])
})

it('keeps a first day in the middle of a month until the month changes', () => {
  const lease = { ...second, dueDay: 10, firstDay: '2025-03-10' }
  const middle = toPlan([lease])
  expect(hasChanges([lease], toLeases(middle))).toBe(false)
  const moved = changeLease(middle, 1, { firstMonth: '2025-04' })
  expect(days(moved)).toEqual([['2025-04-01', '2027-02-28']])
})

it('ends the day before the next lease when its last month runs into it', () => {
  // rent due the 10th of December covers the first days of January
  const lease = { ...second, dueDay: 10, lastDay: '2027-01-05' }
  const { plan: next } = leaseFrom(toPlan([lease]), '2027-01')
  expect(days(next)).toEqual([
    ['2025-03-01', '2026-12-31'],
    ['2027-01-01', null],
  ])
})
