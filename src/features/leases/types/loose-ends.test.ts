import { expect, it } from 'vitest'
import { newLooseEnds } from './loose-ends'

const lease = {
  rentCents: 155000,
  dueDay: 1,
  firstDay: '2025-03-01',
  lastDay: '2027-02-28',
}

it('has a credit for the days after a tenant leaves', () => {
  expect(newLooseEnds([lease], [{ ...lease, lastDay: '2026-12-20' }])).toEqual([
    {
      type: 'daysLeft',
      month: '2026-12',
      lastDay: '2026-12-20',
      days: 11,
      ofDays: 31,
      rentCents: 155000,
      amountCents: 55000,
    },
  ])
})

it('counts the days from due date to due date', () => {
  const tenth = { ...lease, dueDay: 10 }
  expect(
    newLooseEnds([tenth], [{ ...tenth, lastDay: '2027-01-05' }]),
  ).toMatchObject([{ month: '2026-12', days: 4, ofDays: 31 }])
  expect(newLooseEnds([tenth], [{ ...tenth, lastDay: '2027-01-09' }])).toEqual(
    [],
  )
})

it('has a charge for the days before a later due day, at the old rent', () => {
  const next = {
    rentCents: 160000,
    dueDay: 15,
    firstDay: '2027-03-01',
    lastDay: null,
  }
  expect(newLooseEnds([lease], [lease, next])).toEqual([
    {
      type: 'daysNotCovered',
      firstDay: '2027-03-01',
      lastDay: '2027-03-14',
      days: 14,
      ofDays: 31,
      rentCents: 155000,
      amountCents: 70000,
    },
  ])
})

it('has nothing when a lease ends with its month or the next follows', () => {
  const next = { ...lease, firstDay: '2027-01-01' }
  expect(newLooseEnds([], [lease])).toEqual([])
  expect(
    newLooseEnds([lease], [{ ...lease, lastDay: '2026-12-31' }, next]),
  ).toEqual([])
})

it('leaves alone what was there before', () => {
  const left = { ...lease, lastDay: '2026-12-20' }
  expect(newLooseEnds([left], [{ ...left, rentCents: 160000 }])).toEqual([])
})
