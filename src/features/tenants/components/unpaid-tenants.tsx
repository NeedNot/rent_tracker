import { useState } from 'react'
import { formatCount } from '../../../utils/format-count'
import type { UnpaidTenant } from '../types/unpaid-tenant'
import TaskCard from './task-card'

type UnpaidTenantsProps = {
  tenants: UnpaidTenant[]
  today: string
  onPaid: (tenant: UnpaidTenant) => void
}

export default function UnpaidTenants({
  tenants,
  today,
  onPaid,
}: UnpaidTenantsProps) {
  // Later puts the front card at the back of the pile
  const [laterCount, setLaterCount] = useState(0)
  const tenant = tenants[laterCount % tenants.length]
  if (!tenant) return null

  return (
    <section className="flex flex-col gap-3">
      <h2 className="type-title-sm">
        {formatCount(tenants.length, 'unpaid tenant')}
      </h2>
      <TaskCard
        tenant={tenant}
        today={today}
        behind={tenants.length - 1}
        onPaid={() => onPaid(tenant)}
        onLater={
          tenants.length > 1 ? () => setLaterCount(laterCount + 1) : undefined
        }
      />
    </section>
  )
}
