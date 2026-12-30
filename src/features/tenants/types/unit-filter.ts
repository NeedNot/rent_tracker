import { tenantStatus } from './tenant-status'
import type { Unit } from './unit'

export type UnitFilter = 'all' | 'behind' | 'paid'

const unitFilters: { value: UnitFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'behind', label: 'Behind' },
  { value: 'paid', label: 'Paid' },
]

// a tenant whose rent isn't set or hasn't started is only under All
export const matchesFilter = ({ tenant }: Unit, filter: UnitFilter) => {
  if (filter === 'behind') return tenant.balanceCents > 0
  if (filter === 'paid')
    return ['paid', 'paidAhead'].includes(tenantStatus(tenant))
  return true
}

// each filter with its count; one that matches nothing isn't offered
export const countedFilters = (units: Unit[]) =>
  unitFilters
    .map((filter) => ({
      ...filter,
      count: units.filter((unit) => matchesFilter(unit, filter.value)).length,
    }))
    .filter(({ count }) => count > 0)

export const searchUnits = (units: Unit[], query: string) =>
  units.filter(({ unit, tenant }) =>
    [unit, tenant.name].some((text) =>
      text.toLowerCase().includes(query.toLowerCase()),
    ),
  )
