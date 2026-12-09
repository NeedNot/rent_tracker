import { Link } from 'react-router'
import { formatCents } from '../../../utils/currency'
import type { TenantSummary } from '../types/tenant-summary'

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
      <Link
        to={`/tenants/${id}`}
        className="flex min-h-16 items-center gap-3 px-4 py-3 tabular-nums"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-0.75">
          <span className="truncate font-semibold">{name}</span>
          {details.length > 0 && (
            <span className="text-ink-muted truncate text-[13px]">
              {details.join(' · ')}
            </span>
          )}
        </div>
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
      </Link>
    </li>
  )
}
