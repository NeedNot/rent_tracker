import { PlusIcon, SlidersHorizontalIcon } from '@phosphor-icons/react'
import { useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import ButtonLink from '../../components/ui/button-link'
import LoadError from '../../components/ui/load-error'
import NotFound from '../../components/ui/not-found'
import { useGroup } from '../../features/groups/api/get-group'
import { useGroupDetails } from '../../features/groups/api/get-group-details'
import { useGroupSummaries } from '../../features/groups/api/get-group-summaries'
import GroupLoading from '../../features/groups/components/group-loading'
import GroupOverview from '../../features/groups/components/group-overview'
import { summaryOf } from '../../features/groups/types/group-summary'
import { todayIn } from '../../features/groups/types/time-zone'
import { usePastTenants } from '../../features/tenants/api/get-past-tenants'
import { useUnits } from '../../features/tenants/api/get-units'

export default function GroupRoute() {
  const { groupId = '' } = useParams()
  const group = useGroup(groupId)
  const details = useGroupDetails(groupId)
  const summaries = useGroupSummaries()
  const units = useUnits(groupId)
  const past = usePastTenants(groupId)

  const queries = [group, details, summaries, units, past]
  const failed = queries.filter((query) => query.isLoadingError)

  if (group.data === null || failed.length > 0)
    return (
      <>
        <AppBar backTo="/" />
        <div className="px-4 pt-12">
          {group.data === null ? (
            <NotFound />
          ) : (
            <LoadError
              queries={failed}
              action={
                <ButtonLink to="/" variant="outline">
                  Back to groups
                </ButtonLink>
              }
            />
          )}
        </div>
      </>
    )

  return (
    <>
      <AppBar backTo="/">
        <ButtonLink
          to={`/groups/${groupId}/tenants/new`}
          preventScrollReset
          variant="icon"
          aria-label="Add a tenant"
        >
          <PlusIcon weight="bold" />
        </ButtonLink>
        <ButtonLink
          to={`/groups/${groupId}/settings`}
          variant="icon"
          aria-label="Group settings"
        >
          <SlidersHorizontalIcon weight="bold" />
        </ButtonLink>
      </AppBar>
      <div className="px-4">
        {!group.data ||
        !details.data ||
        !summaries.data ||
        !units.data ||
        !past.data ? (
          <GroupLoading />
        ) : (
          <GroupOverview
            // a search belongs to its group
            key={groupId}
            id={groupId}
            name={group.data.name}
            address={details.data.address}
            totals={summaryOf(groupId, summaries.data)}
            units={units.data}
            pastTenantCount={past.data.length}
            today={todayIn(group.data.settings.timeZone)}
          />
        )}
      </div>
    </>
  )
}
