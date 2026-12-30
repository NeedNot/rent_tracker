import { useState } from 'react'
import ChipGroup from '../../../components/ui/chip-group'
import SearchField from '../../../components/ui/search-field'
import SearchResults from '../../../components/ui/search-results'
import { useSearch } from '../../../hooks/use-search'
import { formatCount } from '../../../utils/format-count'
import UnpaidTenants from '../../tenants/components/unpaid-tenants'
import type { UnpaidTenant } from '../../tenants/types/unpaid-tenant'
import {
  matchesFilter,
  searchGroups,
  usefulFilters,
  type GroupFilter,
} from '../types/group-filter'
import { sumGroups, type GroupWithSummary } from '../types/group-summary'
import GroupTable from './group-table'
import MonthSummary from './month-summary'

type GroupsOverviewProps = {
  groups: GroupWithSummary[]
  unpaid: UnpaidTenant[]
  today: string
  opening: boolean
  onPaid: (tenantId: string) => void
}

export default function GroupsOverview({
  groups,
  unpaid,
  today,
  opening,
  onPaid,
}: GroupsOverviewProps) {
  const { query, isSearching, clear, field } = useSearch()
  const found = searchGroups(groups, query)
  const foundCount = formatCount(found.length, 'group')
  const [chosen, setChosen] = useState<GroupFilter>('all')
  const filters = usefulFilters(groups)
  // the chosen filter is gone once its last group is
  const filter = filters.some(({ value }) => value === chosen) ? chosen : 'all'

  return (
    <>
      {!isSearching && (
        <div className="flex flex-col gap-6.5 pb-6.5">
          <MonthSummary
            month={today.slice(0, 7)}
            unpaidCount={unpaid.length}
            {...sumGroups(groups)}
          />
          {unpaid.length > 0 && (
            <div className="pb-1.5">
              <UnpaidTenants
                tenants={unpaid}
                today={today}
                opening={opening}
                onPaid={onPaid}
              />
            </div>
          )}
        </div>
      )}
      <div className={isSearching ? 'pt-1 pb-5' : 'pb-3'}>
        <SearchField placeholder="Search groups" {...field} />
      </div>
      {isSearching ? (
        <SearchResults
          query={query}
          summary={foundCount}
          isEmpty={found.length === 0}
          onClear={clear}
        >
          <GroupTable title={foundCount} groups={found} />
        </SearchResults>
      ) : (
        <div className="flex flex-col gap-4.5">
          <ChipGroup
            label="Show groups"
            options={filters}
            value={filter}
            onValueChange={setChosen}
          />
          <GroupTable
            groups={groups.filter((group) => matchesFilter(group, filter))}
          />
        </div>
      )}
    </>
  )
}
