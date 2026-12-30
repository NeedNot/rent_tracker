import ListTable from '../../../components/ui/list-table'
import { sumUnits, type Unit } from '../types/unit'
import { owedWidth, paidWidth } from './tenant-columns'
import TenantRow from './tenant-row'
import TotalRow from './total-row'

type UnitTableProps = {
  title?: string
  units: Unit[]
  today: string
  // without it there is no total
  totalLabel?: string
}

export default function UnitTable({
  title = 'Unit',
  units,
  today,
  totalLabel,
}: UnitTableProps) {
  return (
    <div>
      <ListTable
        title={title}
        amounts={[
          { label: 'Paid', width: paidWidth },
          { label: 'Owed', width: owedWidth },
        ]}
      >
        {units.map((unit) => (
          <li key={unit.tenant.id}>
            <TenantRow {...unit} today={today} />
          </li>
        ))}
      </ListTable>
      {totalLabel && <TotalRow label={totalLabel} {...sumUnits(units)} />}
    </div>
  )
}
