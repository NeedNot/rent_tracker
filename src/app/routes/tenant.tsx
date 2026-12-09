import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import { useGroup } from '../../features/groups/api/get-group'
import { useTenant } from '../../features/tenants/api/get-tenant'
import BalanceCard from '../../features/tenants/components/balance-card'
import ContactCard from '../../features/tenants/components/contact-card'
import EditContactSheet from '../../features/tenants/components/edit-contact-sheet'
import LateFeePrompt from '../../features/tenants/components/late-fee-prompt'
import type { TenantStatus } from '../../features/tenants/types/tenant-status'
import { formatCents } from '../../utils/currency'
import { fromHundredths } from '../../utils/hundredths'

type LateFeeDue = { month: string; feeCents: number; isGroupFee: boolean }

export default function TenantRoute() {
  const { tenantId } = useParams()
  if (!tenantId) return <Navigate to="/" replace />
  return <TenantPage tenantId={tenantId} />
}

function TenantPage({ tenantId }: { tenantId: string }) {
  const tenant = useTenant(tenantId)
  const [isEditingContact, setIsEditingContact] = useState(false)

  if (tenant.isPending) return <p className="text-ink-muted py-6">Loading…</p>
  if (tenant.isError)
    return <p className="text-danger py-6">{tenant.error.message}</p>

  const { groupId, name, contact, rules, currentLease } = tenant.data
  const lateFee =
    rules.lateFeeUnit === 'cents'
      ? formatCents(rules.lateFeeAmount)
      : `${fromHundredths(rules.lateFeeAmount)}%`

  // placeholders until payments and charges exist
  const status: TenantStatus = 'paid'
  const lateFeeDue = null as LateFeeDue | null

  return (
    <div className="flex flex-col gap-4 pb-6">
      <TenantAppBar groupId={groupId} name={name} contactName={contact?.name} />
      <BalanceCard
        status={status}
        balanceCents={0}
        rentCents={0}
        lateFeeCents={0}
      />
      {lateFeeDue && <LateFeePrompt {...lateFeeDue} />}
      <ContactCard contact={contact} onEdit={() => setIsEditingContact(true)} />
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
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
      <EditContactSheet
        tenantId={tenantId}
        contact={contact}
        open={isEditingContact}
        onOpenChange={setIsEditingContact}
      />
    </div>
  )
}

function TenantAppBar({
  groupId,
  name,
  contactName,
}: {
  groupId: string
  name: string
  contactName?: string
}) {
  const group = useGroup(groupId)
  const subtitle = [contactName, group.data?.name].filter(Boolean).join(' · ')

  return (
    <AppBar
      title={name}
      subtitle={subtitle}
      backTo={`/groups/${groupId}`}
      backLabel="Back to group"
      menuLabel="Tenant options"
    />
  )
}
