import { Link, Navigate, useParams } from 'react-router'
import { useTenant } from '../../features/tenants/api/get-tenant'
import { formatCents } from '../../utils/currency'
import { fromHundredths } from '../../utils/hundredths'
import { formatPhone } from '../../utils/phone'

export default function TenantRoute() {
  const { tenantId } = useParams()
  if (!tenantId) return <Navigate to="/" replace />
  return <TenantPage tenantId={tenantId} />
}

function TenantPage({ tenantId }: { tenantId: string }) {
  const tenant = useTenant(tenantId)

  if (tenant.isPending) return <p className="text-ink-muted py-6">Loading…</p>
  if (tenant.isError)
    return <p className="text-danger py-6">{tenant.error.message}</p>

  const { groupId, name, contact, rules, currentLease } = tenant.data
  const lateFee =
    rules.lateFeeUnit === 'cents'
      ? formatCents(rules.lateFeeAmount)
      : `${fromHundredths(rules.lateFeeAmount)}%`

  return (
    <div className="flex flex-col gap-4 py-4">
      <Link to={`/groups/${groupId}`} className="text-ink-muted">
        Back to group
      </Link>
      <h1 className="font-display text-2xl font-semibold">{name}</h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="text-ink-muted">Contact</dt>
        <dd>{contact?.name ?? '—'}</dd>
        <dt className="text-ink-muted">Email</dt>
        <dd>{contact?.email ?? '—'}</dd>
        <dt className="text-ink-muted">Phone</dt>
        <dd>{contact?.phone ? formatPhone(contact.phone) : '—'}</dd>
        <dt className="text-ink-muted">Payment order</dt>
        <dd>
          {rules.paymentOrder === 'rentFirst' ? 'Rent first' : 'Oldest first'}
        </dd>
        <dt className="text-ink-muted">Grace period</dt>
        <dd>{rules.gracePeriodDays} days</dd>
        <dt className="text-ink-muted">Late fee</dt>
        <dd>{lateFee}</dd>
      </dl>
      {currentLease ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-ink-muted">Rent</dt>
          <dd>{formatCents(currentLease.rentCents)}</dd>
          <dt className="text-ink-muted">Due day</dt>
          <dd>{currentLease.dueDay}</dd>
          <dt className="text-ink-muted">Deposit</dt>
          <dd>{formatCents(currentLease.depositCents)}</dd>
          <dt className="text-ink-muted">Lease</dt>
          <dd>
            {currentLease.firstDay} – {currentLease.lastDay ?? 'open'}
          </dd>
        </dl>
      ) : (
        <p className="text-ink-muted">No current lease.</p>
      )}
    </div>
  )
}
