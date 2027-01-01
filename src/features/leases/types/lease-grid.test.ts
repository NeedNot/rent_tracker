import { describe, expect, it } from 'vitest'
import { monthsBetween } from '../../../utils/date'
import {
  firstAddMonth,
  gridPieces,
  leaseName,
  leasesAround,
  monthNotes,
  type GridLease,
} from './lease-grid'

const lease: GridLease = {
  key: 1,
  firstMonth: '2025-03',
  lastMonth: '2025-04',
  rentCents: 155050,
  color: 1,
}
const months = monthsBetween('2025-01', '2025-06')
const notes = (changes: Partial<GridLease>, thisMonth = '2026-12') =>
  monthNotes(months, [{ ...lease, ...changes }], thisMonth).map(
    (note) => note?.text,
  )

it('cuts a row where leases and empty runs meet', () => {
  const next = { ...lease, key: 2, firstMonth: '2025-05', lastMonth: null }
  expect(
    gridPieces(months, [lease, next]).map((piece) => [
      piece.lease?.key,
      piece.months.length,
    ]),
  ).toEqual([
    [undefined, 2],
    [1, 2],
    [2, 2],
  ])
})

it('keeps a lease that ended in December for the "+" in January', () => {
  const ended = { ...lease, lastMonth: '2025-12' }
  expect(leasesAround([ended], 2026)).toEqual([ended])
  expect(leasesAround([ended], 2027)).toEqual([])
})

it.each([
  ['2025-03', '2024-01'],
  ['2024-01', '2023-01'],
  ['2000-05', '2000-01'],
])('puts the first "+" for a lease from %s in %s', (firstMonth, expected) => {
  expect(firstAddMonth([{ ...lease, firstMonth }], '2026-12')).toBe(expected)
})

describe('monthNotes', () => {
  it('drops the cents when the rent has only its own month', () => {
    expect(notes({})[2]).toBe('$1,550.50')
    expect(notes({ lastMonth: '2025-03' })[2]).toBe('$1,550')
    expect(notes({ endNote: 'to 20' }).slice(2, 4)).toEqual(['$1,550', 'to 20'])
  })

  it('shows "Now" where nothing else is', () => {
    expect(notes({}, '2025-01')[0]).toBe('Now')
    expect(notes({}, '2025-03')[2]).toBe('$1,550.50')
    expect(notes({ endNote: 'to 20' }, '2025-04')[3]).toBe('to 20')
    // a long rent runs over the next month
    expect(notes({}, '2025-04')[3]).toBeUndefined()
    expect(notes({ rentCents: 155000 }, '2025-04')[3]).toBe('Now')
  })
})

it('names a lease', () => {
  expect(leaseName(lease)).toBe('Lease Mar 2025 to Apr 2025, $1,550.50')
  expect(leaseName({ ...lease, lastMonth: null, rentCents: null })).toBe(
    'Lease from Mar 2025',
  )
  expect(leaseName({ ...lease, lastMonth: '2025-03', endNote: 'to 20' })).toBe(
    'Lease Mar 2025 (to 20), $1,550.50',
  )
})
