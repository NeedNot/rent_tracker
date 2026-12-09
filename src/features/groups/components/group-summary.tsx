import { formatCents } from '../../../utils/currency'
import { formatCount } from '../../../utils/format-count'
import {
  tenantStatusOrder,
  tenantStatusStyles,
  type TenantStatus,
} from '../../tenants/types/tenant-status'

type GroupSummaryProps = {
  outstandingCents: number
  tenantCount: number
  statusCounts: Record<TenantStatus, number>
}

export default function GroupSummary({
  outstandingCents,
  tenantCount,
  statusCounts,
}: GroupSummaryProps) {
  return (
    <section
      aria-label="Group summary"
      className="flex flex-col gap-5 tabular-nums"
    >
      <div className="flex flex-col gap-1">
        <span className="text-ink-muted text-sm">
          Outstanding · {formatCount(tenantCount, 'tenant')}
        </span>
        <span className="font-display text-[44px] leading-12 font-semibold tracking-[-1px]">
          {formatCents(outstandingCents)}
        </span>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {tenantStatusOrder.map((status) => (
          <div
            key={status}
            className={`flex flex-col gap-1 rounded-xl px-3 py-2.5 ${tenantStatusStyles[status].tile}`}
          >
            <dt className="text-[13px] font-semibold">
              {tenantStatusStyles[status].label}
            </dt>
            <dd className="font-display text-2xl font-semibold">
              {statusCounts[status]}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
