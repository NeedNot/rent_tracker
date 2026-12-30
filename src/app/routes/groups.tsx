import ButtonLink from '../../components/ui/button-link'
import LoadError from '../../components/ui/load-error'
import { useGroupSummaries } from '../../features/groups/api/get-group-summaries'
import { useGroups } from '../../features/groups/api/get-groups'
import FirstGroup from '../../features/groups/components/first-group'
import GroupsOverview from '../../features/groups/components/groups-overview'
import GroupsLoading from '../../features/groups/components/groups-loading'
import { joinSummaries } from '../../features/groups/types/group-summary'
import { usePaidTenant } from '../../features/ledger/api/use-paid-tenant'
import StatementActions from '../../features/ledger/components/statement-actions'
import { useUnpaidTenants } from '../../features/tenants/api/get-unpaid-tenants'
import { formatMonthYear, localToday } from '../../utils/date'

export default function GroupsRoute() {
  const groups = useGroups()
  const summaries = useGroupSummaries()
  const unpaid = useUnpaidTenants()
  const paid = usePaidTenant()
  const today = localToday()

  const failed = [groups, summaries, unpaid].filter((q) => q.isLoadingError)
  if (failed.length > 0)
    return (
      <div className="px-4 pt-26">
        <LoadError queries={failed} />
      </div>
    )

  return (
    <div className="px-4">
      <header className="flex items-center justify-between pt-4.5 pb-2">
        <h1 className="type-body-strong">
          {formatMonthYear(today.slice(0, 7))}
        </h1>
        <ButtonLink to="/groups/new" preventScrollReset variant="text">
          New group
        </ButtonLink>
      </header>
      {!groups.data || !summaries.data || !unpaid.data ? (
        <GroupsLoading />
      ) : groups.data.length === 0 ? (
        <FirstGroup />
      ) : (
        <GroupsOverview
          groups={joinSummaries(groups.data, summaries.data)}
          unpaid={unpaid.data}
          today={today}
          opening={paid.opening}
          onPaid={paid.open}
        />
      )}
      {paid.actions && (
        <StatementActions
          key={paid.actions.statement.tenant.id}
          asksLateFee={false}
          {...paid.actions}
        />
      )}
    </div>
  )
}
