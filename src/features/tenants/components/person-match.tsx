import { Link } from 'react-router'
import Row from '../../../components/ui/row'
import { cn } from '../../../lib/utils'
import { formatBalance } from '../../../utils/currency'
import type { TenantMatch } from '../types/tenant-match'

export default function PersonMatch({
  id,
  name,
  unit,
  groupName,
  balanceCents,
}: TenantMatch) {
  return (
    <li>
      <Row
        pressable
        render={<Link to={`/tenants/${id}`} />}
        className="min-h-16 gap-3 pt-2.5 pb-2.25"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-0.5 wrap-anywhere">
          <span className="type-body-strong">{name}</span>
          <span className="type-caption text-secondary">
            {unit}, {groupName}
          </span>
        </span>
        <span
          className={cn(
            'type-body-strong whitespace-nowrap',
            balanceCents > 0 && 'text-late',
          )}
        >
          {balanceCents === 0 ? 'Paid' : formatBalance(balanceCents)}
        </span>
      </Row>
    </li>
  )
}
