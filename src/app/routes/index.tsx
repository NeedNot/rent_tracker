import { useGroups } from '../../features/groups/api/get-groups'
import GroupList from '../../features/groups/components/group-list'
import GroupListItem from '../../features/groups/components/group-list-item'
import SummaryCard from '../../features/home/components/summary-card'

export default function IndexRoute() {
  const { data: groups = [] } = useGroups()

  return (
    <div className="flex flex-col gap-5">
      <SummaryCard
        groupCount={groups.length}
        numberLate={0}
        outstandingCents={0}
      />
      <GroupList>
        {groups.map((group) => (
          <GroupListItem
            key={group.id}
            name={group.name}
            tenantCount={0}
            lateCount={0}
            outstandingCents={0}
          />
        ))}
      </GroupList>
    </div>
  )
}
