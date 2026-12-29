import RowList from '../../../components/ui/row-list'
import TableHead from '../../../components/ui/table-head'
import GroupRow, {
  collectedColumn,
  owedColumn,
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
    <div>
      {/* each row says what its amounts are */}
      <div aria-hidden>
        <TableHead>
          <span className="min-w-0 flex-1">{title}</span>
          <span className={collectedColumn}>Collected</span>
          <span className={owedColumn}>Owed</span>
        </TableHead>
      </div>
      <RowList>
        {groups.map((group) => (
          <li key={group.id}>
            <GroupRow {...group} />
          </li>
        ))}
      </RowList>
    </div>
  )
}
