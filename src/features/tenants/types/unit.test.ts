import { expect, it } from 'vitest'
import { compareUnits, sumUnits, type Unit } from './unit'
import { countedFilters, matchesFilter, searchUnits } from './unit-filter'

const rented = (
  unit: string,
  name: string,
  paidCents: number,
  balanceCents: number,
  rentCents: number | null = 160000,
  startsOn: string | null = null,
): Unit => ({
  unit,
  tenant: {
    id: name,
    name,
    rentCents,
    startsOn,
    paidCents,
    balanceCents,
    isLate: false,
  },
})

const jun = rented('4A', 'Jun Park', 160000, 0)
const nia = rented('4B', 'Nia Grant', 160000, -50000)
const maya = rented('Sunset', 'Maya Brooks', 0, 0, null)
const dana = rented('3B', 'Dana Whitfield', 95000, 65000)
const nora = rented('1C', 'Nora Lind', 0, 0, 0, '2027-01-01')
const units = [jun, nia, maya, dana, nora]

it('adds up what was paid and owed without counting credit', () => {
  expect(sumUnits(units)).toEqual({ paidCents: 415000, owedCents: 65000 })
})

it('sorts units into behind and paid, and one that pays no rent yet into neither', () => {
  const under = (filter: Parameters<typeof matchesFilter>[1]) =>
    units.filter((unit) => matchesFilter(unit, filter))

  expect(under('all')).toEqual(units)
  expect(under('behind')).toEqual([dana])
  expect(under('paid')).toEqual([jun, nia])
})

it('counts the filters and offers only those that match a unit', () => {
  const counts = (list: Unit[]) =>
    countedFilters(list).map(({ value, count }) => [value, count])

  expect(counts(units)).toEqual([
    ['all', 5],
    ['behind', 1],
    ['paid', 2],
  ])
  expect(counts([jun])).toEqual([
    ['all', 1],
    ['paid', 1],
  ])
})

it('finds units by their name or tenant, ignoring case', () => {
  expect(searchUnits(units, '3b')).toEqual([dana])
  expect(searchUnits(units, 'sun')).toEqual([maya])
  expect(searchUnits(units, 'PARK')).toEqual([jun])
  expect(searchUnits(units, '9C')).toEqual([])
})

it('sorts units by floor, highest first, then by letter', () => {
  const sorted = ['1A', 'Sunset', '10', '4B', '4A', 'G3'].sort(compareUnits)

  expect(sorted).toEqual(['10', '4A', '4B', 'G3', '1A', 'Sunset'])
})
