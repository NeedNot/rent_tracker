import { expect, it } from 'vitest'
import { matchesFilter, searchGroups, usefulFilters } from './group-filter'

const behind = { owedCents: 50000, vacantCount: 0 }
const paidUp = { owedCents: 0, vacantCount: 1 }

it('sorts groups into behind, paid up and vacant', () => {
  expect(matchesFilter(behind, 'behind')).toBe(true)
  expect(matchesFilter(behind, 'paidUp')).toBe(false)
  expect(matchesFilter(behind, 'vacant')).toBe(false)
  expect(matchesFilter(paidUp, 'behind')).toBe(false)
  expect(matchesFilter(paidUp, 'paidUp')).toBe(true)
  expect(matchesFilter(paidUp, 'vacant')).toBe(true)
  expect(matchesFilter(behind, 'all')).toBe(true)
})

it('offers only the filters that match a group', () => {
  const offered = (groups: Parameters<typeof usefulFilters>[0]) =>
    usefulFilters(groups).map(({ value }) => value)

  expect(offered([behind, paidUp])).toEqual([
    'all',
    'behind',
    'paidUp',
    'vacant',
  ])
  expect(offered([behind])).toEqual(['all', 'behind'])
  expect(offered([paidUp])).toEqual(['all', 'paidUp', 'vacant'])
})

it('finds groups by any part of their name, ignoring case', () => {
  const groups = [{ name: 'Maple Court' }, { name: '1st Street Duplex' }]

  expect(searchGroups(groups, 'PL')).toEqual(groups)
  expect(searchGroups(groups, 'maple')).toEqual([groups[0]])
  expect(searchGroups(groups, '3b')).toEqual([])
})
