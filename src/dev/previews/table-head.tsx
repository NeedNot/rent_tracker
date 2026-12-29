import TableHead from '../../components/ui/table-head'
import Variant from '../variant'

export default function TableHeadPreview() {
  return (
    <>
      <Variant name="Groups">
        <TableHead>
          <span className="flex-1">Group</span>
          <span className="min-w-20.5 text-right">Collected</span>
          <span className="min-w-19.5 text-right">Owed</span>
        </TableHead>
      </Variant>
      <Variant name="Count and balance">
        <TableHead>
          <span className="flex-1">2 people</span>
          <span className="min-w-18 text-right">Balance</span>
        </TableHead>
      </Variant>
      <Variant name="Long label">
        <TableHead>
          <span className="min-w-0 flex-1">
            Everyone who has ever rented a unit in this group of buildings
          </span>
          <span className="min-w-20.5 text-right">Collected</span>
          <span className="min-w-19.5 text-right">Owed</span>
        </TableHead>
      </Variant>
    </>
  )
}
