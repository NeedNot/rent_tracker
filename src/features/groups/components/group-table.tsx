import ListTable from '../../../components/ui/list-table'
import GroupRow, {
  collectedWidth,
  owedWidth,
  type GroupRowProps,
} from './group-row'

type GroupTableProps = {
  title?: string
  groups: GroupRowProps[]
}

export default function GroupTable({
  title = 'Group',
  groups,
}: GroupTableProps) {
  return (
    <ListTable
      title={title}
      amounts={[
        { label: 'Collected', width: collectedWidth },
        { label: 'Owed', width: owedWidth },
      ]}
    >
      {groups.map((group) => (
        <li key={group.id}>
          <GroupRow {...group} />
        </li>
      ))}
    </ListTable>
  )
}
