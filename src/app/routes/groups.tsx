import { WarningCircleIcon } from '@phosphor-icons/react'
import Button from '../../components/ui/button'
import ButtonLink from '../../components/ui/button-link'
import PageMessage from '../../components/ui/page-message'
import { useGroupSummaries } from '../../features/groups/api/get-group-summaries'
import { useGroups } from '../../features/groups/api/get-groups'
import FirstGroup from '../../features/groups/components/first-group'
import GroupsOverview from '../../features/groups/components/groups-overview'
import GroupsLoading from '../../features/groups/components/groups-loading'
import { joinSummaries } from '../../features/groups/types/group-summary'
import { useUnpaidTenants } from '../../features/tenants/api/get-unpaid-tenants'
import { formatMonthYear, localToday } from '../../utils/date'

export default function GroupsRoute() {
  const groups = useGroups()
  const summaries = useGroupSummaries()
  const unpaid = useUnpaidTenants()
  const today = localToday()

  const failed = [groups, summaries, unpaid].filter((q) => q.isLoadingError)
  if (failed.length > 0)
    return (
      <div className="px-4 pt-26">
        <PageMessage
          icon={<WarningCircleIcon weight="fill" className="text-danger" />}
          title="This didn’t load"
          actions={
            <Button
              disabled={failed.some((q) => q.isFetching)}
              onClick={() => failed.forEach((q) => q.refetch())}
            >
              Try again
            </Button>
          }
        >
          Something went wrong on our side, not yours. Your records are safe.
        </PageMessage>
      </div>
    )

  return (
    <div className="px-4">
      <header className="flex items-center justify-between pt-4.5 pb-2">
        <h1 className="type-body-strong">
          {formatMonthYear(today.slice(0, 7))}
        </h1>
        <ButtonLink to="/groups/new" variant="text">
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
        />
      )}
    </div>
  )
}
