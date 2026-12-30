import { useState } from 'react'
import ChipGroup from '../../../components/ui/chip-group'
import PageHeading from '../../../components/ui/page-heading'
import SearchField from '../../../components/ui/search-field'
import SearchResults from '../../../components/ui/search-results'
import { useSearch } from '../../../hooks/use-search'
import { formatCount } from '../../../utils/format-count'
import FirstTenant from '../../tenants/components/first-tenant'
import PastTenantsLink from '../../tenants/components/past-tenants-link'
import UnitTable from '../../tenants/components/unit-table'
import type { Unit } from '../../tenants/types/unit'
import {
  countedFilters,
  matchesFilter,
  searchUnits,
  type UnitFilter,
} from '../../tenants/types/unit-filter'
import type { MonthTotals } from '../types/group-summary'
import GroupStats from './group-stats'

type GroupOverviewProps = {
  id: string
  name: string
  address: string | null
  totals: MonthTotals
  units: Unit[]
  pastTenantCount: number
  today: string
}

export default function GroupOverview({
  id,
  name,
  address,
  totals,
  units,
  pastTenantCount,
  today,
}: GroupOverviewProps) {
  const { query, isSearching, clear, field } = useSearch()
  const found = searchUnits(units, query)
  const foundCount = formatCount(found.length, 'unit')
  const [chosen, setChosen] = useState<UnitFilter>('all')
  const filters = countedFilters(units)
  // the chosen filter is gone once its last unit is
  const filter = filters.some(({ value }) => value === chosen) ? chosen : 'all'

  const heading = (
    <div className="flex flex-col gap-5.5">
      <PageHeading title={name} line={address} />
      <GroupStats {...totals} />
    </div>
  )
  const past = pastTenantCount > 0 && (
    <PastTenantsLink groupId={id} count={pastTenantCount} />
  )

  if (units.length === 0)
    return (
      <div className="flex flex-col gap-6.5">
        {heading}
        <FirstTenant groupId={id} />
        {past}
      </div>
    )

  return (
    <>
      {!isSearching && heading}
      <div className={isSearching ? 'pt-3 pb-5' : 'py-3'}>
        <SearchField placeholder="Unit or tenant" {...field} />
      </div>
      {isSearching ? (
        <SearchResults
          query={query}
          summary={foundCount}
          isEmpty={found.length === 0}
          hint={`Try a unit like ${units[0]!.unit} or part of a name.`}
          onClear={clear}
        >
          <UnitTable title={foundCount} units={found} today={today} />
        </SearchResults>
      ) : (
        <div className="flex flex-col gap-4">
          <ChipGroup
            label="Show units"
            options={filters}
            value={filter}
            onValueChange={setChosen}
          />
          <div>
            <UnitTable
              units={units.filter((unit) => matchesFilter(unit, filter))}
              today={today}
              totalLabel={filter === 'all' ? 'Total' : 'Total shown'}
            />
            {filter === 'all' && past && <div className="pt-1.5">{past}</div>}
          </div>
        </div>
      )}
    </>
  )
}
