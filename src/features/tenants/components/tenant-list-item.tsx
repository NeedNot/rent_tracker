import { Link } from 'react-router'
import { formatCents } from '../../../utils/currency'
import type { TenantSummary } from '../types/tenant-summary'
import Item, {
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '../../../components/ui/item'

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const amountClasses = {
  late: 'text-danger',
  owes: 'text-ink',
  paid: 'text-ink-muted',
}

export default function TenantListItem({
  id,
  name,
  contactName,
  status,
  balanceCents,
  dueDate,
}: TenantSummary) {
  const details = [
    contactName,
    dueDate && `due ${shortDate.format(new Date(dueDate))}`,
  ].filter(Boolean)
  const isCredit = balanceCents < 0

  return (
    <li>
      <Item
        render={<Link to={`/tenants/${id}`} />}
        className="min-h-16 tabular-nums"
      >
        <ItemContent>
          <ItemTitle>{name}</ItemTitle>
          {details.length > 0 && (
            <ItemDescription className="truncate">
              {details.join(' · ')}
            </ItemDescription>
          )}
        </ItemContent>
        <div className="flex shrink-0 flex-col items-end">
          {isCredit && (
            <span className="text-success text-xs font-semibold">Credit</span>
          )}
          <span
            className={`font-display text-lg font-semibold ${isCredit ? 'text-success' : amountClasses[status]}`}
          >
            {formatCents(Math.abs(balanceCents))}
          </span>
        </div>
      </Item>
    </li>
  )
}
