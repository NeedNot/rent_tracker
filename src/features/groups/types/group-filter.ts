import type { GroupSummary } from './group-summary'

type Filterable = Pick<GroupSummary, 'owedCents' | 'vacantCount'>

export type GroupFilter = 'all' | 'behind' | 'paidUp' | 'vacant'

export const groupFilters: { value: GroupFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'behind', label: 'Behind' },
  { value: 'paidUp', label: 'Paid up' },
  { value: 'vacant', label: 'Vacant' },
]

export const matchesFilter = (
  { owedCents, vacantCount }: Filterable,
  filter: GroupFilter,
) => {
  if (filter === 'behind') return owedCents > 0
  if (filter === 'paidUp') return owedCents <= 0
  if (filter === 'vacant') return vacantCount > 0
  return true
}

// a filter nothing matches isn't offered
export const usefulFilters = (groups: Filterable[]) =>
  groupFilters.filter(({ value }) =>
    groups.some((group) => matchesFilter(group, value)),
  )

export const searchGroups = <T extends { name: string }>(
  groups: T[],
  query: string,
) =>
  groups.filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()))
