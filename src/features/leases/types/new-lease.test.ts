import { expect, it } from 'vitest'
import {
  dueDateIn,
  emptyLeaseDraft,
  leaseErrors,
  toNewLease,
  whatHappensNext,
} from './new-lease'

const today = '2026-12-21'
const draft = { ...emptyLeaseDraft(today), rentCents: 152500 }

it('starts next month', () => {
  expect(toNewLease(draft)).toEqual({
    rentCents: 152500,
    dueDay: 1,
    firstDay: '2027-01-01',
    lastDay: null,
  })
})

it('is due on the last day of a month without the due day', () => {
  expect(dueDateIn('2027-02', 31)).toBe('2027-02-28')
  expect(dueDateIn('2028-02', 30)).toBe('2028-02-29')
  expect(dueDateIn('2026-12', 31)).toBe('2026-12-31')
})

it('needs a rent and an end after the start', () => {
  expect(leaseErrors(emptyLeaseDraft(today)).rent).toBeDefined()
  expect(leaseErrors({ ...draft, lastDay: '2026-12-31' }).lastDay).toBeDefined()
  expect(leaseErrors({ ...draft, lastDay: '2027-01-01' })).toEqual({})
})

// the same day the ledger turns it late: more than 5 days after Jan 1
it('says when rent is charged and turns late', () => {
  expect(whatHappensNext(draft, 5, today)).toBe(
    '$1,525 is charged on Jan 1, 2027 and every month after. It turns late on Jan 7 if it isn’t paid.',
  )
})

it('says so when the first rent is already late', () => {
  const past = { ...draft, firstMonth: '2026-10' }
  expect(whatHappensNext(past, 5, today)).toBe(
    '$1,525 is charged on Oct 1, 2026 and every month after. It’s already late if it isn’t paid.',
  )
})

it('says nothing while nothing would be charged', () => {
  expect(
    whatHappensNext({ ...draft, rentCents: null }, 5, today),
  ).toBeUndefined()
  expect(
    whatHappensNext({ ...draft, dueDay: 15, lastDay: '2027-01-10' }, 5, today),
  ).toBeUndefined()
})
