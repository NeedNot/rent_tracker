import { useGroups } from '../../features/groups/api/get-groups'
import SummaryCard from '../../features/home/components/summary-card'

export default function IndexRoute() {
  const { data: groups = [] } = useGroups()

  return (
    <SummaryCard groupCount={groups.length} numberLate={0} outstanding={0} />
  )
}
