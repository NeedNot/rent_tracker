import { useState } from 'react'
import Fab from '../../components/ui/fab'
import { useGroups } from '../../features/groups/api/get-groups'
import GroupList from '../../features/groups/components/group-list'
import GroupListItem from '../../features/groups/components/group-list-item'
import CreateGroupSheet from '../../features/groups/components/create-group-sheet'
import SummaryCard from '../../features/home/components/summary-card'

export default function IndexRoute() {
  const { data: groups = [] } = useGroups()
  const [isCreating, setIsCreating] = useState(false)

  return (
    <div className="flex flex-col gap-5 pb-20">
      <SummaryCard
        groupCount={groups.length}
        numberLate={0}
        outstandingCents={0}
      />
      <GroupList>
        {groups.map((group) => (
          <GroupListItem
            key={group.id}
            id={group.id}
            name={group.name}
            tenantCount={0}
            lateCount={0}
            outstandingCents={0}
          />
        ))}
      </GroupList>
      <Fab label="New group" onClick={() => setIsCreating(true)} />
      <CreateGroupSheet open={isCreating} onOpenChange={setIsCreating} />
    </div>
  )
}
