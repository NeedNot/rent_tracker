import { useEffect, useState } from 'react'
import ChipGroup from '../../../components/ui/chip-group'
import SearchField from '../../../components/ui/search-field'
import UnpaidTenants from '../../tenants/components/unpaid-tenants'
import type { UnpaidTenant } from '../../tenants/types/unpaid-tenant'
import {
  matchesFilter,
  searchGroups,
  usefulFilters,
  type GroupFilter,
} from '../types/group-filter'
import { sumGroups, type GroupWithSummary } from '../types/group-summary'
import GroupSearchResults from './group-search-results'
import GroupTable from './group-table'
import MonthSummary from './month-summary'

type GroupsOverviewProps = {
  groups: GroupWithSummary[]
  unpaid: UnpaidTenant[]
  today: string
}

export default function GroupsOverview({
  groups,
  unpaid,
  today,
}: GroupsOverviewProps) {
  const [text, setText] = useState('')
  const [chosen, setChosen] = useState<GroupFilter>('all')
  const query = text.trim()
  const isSearching = query !== ''
  const filters = usefulFilters(groups)
  // the chosen filter is gone once its last group is
  const filter = filters.some(({ value }) => value === chosen) ? chosen : 'all'

  // what is above the field disappears, and the results start at the top
  useEffect(() => {
    if (isSearching) window.scrollTo(0, 0)
  }, [isSearching])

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
                // opens Record payment once that sheet exists
                onPaid={() => {}}
              />
            </div>
          )}
        </div>
      )}
      <div className={isSearching ? 'pt-1 pb-5' : 'pb-3'}>
        <SearchField
          placeholder="Search groups"
          value={text}
          onValueChange={setText}
        />
      </div>
      {isSearching ? (
        <GroupSearchResults
          query={query}
          groups={searchGroups(groups, query)}
          onClear={() => setText('')}
        />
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
