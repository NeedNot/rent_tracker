import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import { useGroup } from '../../features/groups/api/get-group'
import { useTenant } from '../../features/tenants/api/get-tenant'
import BalanceCard from '../../features/tenants/components/balance-card'
import ContactCard from '../../features/tenants/components/contact-card'
import DetailsCard from '../../features/tenants/components/details-card'
import EditContactSheet from '../../features/tenants/components/edit-contact-sheet'
import EditNotesSheet from '../../features/tenants/components/edit-notes-sheet'
import LateFeePrompt from '../../features/tenants/components/late-fee-prompt'
import LeaseCard from '../../features/tenants/components/lease-card'
import type { TenantStatus } from '../../features/tenants/types/tenant-status'

type LateFeeDue = { month: string; feeCents: number; isGroupFee: boolean }

export default function TenantRoute() {
  const { tenantId } = useParams()
  if (!tenantId) return <Navigate to="/" replace />
  return <TenantPage tenantId={tenantId} />
}

function TenantPage({ tenantId }: { tenantId: string }) {
  const tenant = useTenant(tenantId)
  const [isEditingContact, setIsEditingContact] = useState(false)
  const [isEditingNotes, setIsEditingNotes] = useState(false)

  if (tenant.isPending) return <p className="text-ink-muted py-6">Loading…</p>
  if (tenant.isError)
    return <p className="text-danger py-6">{tenant.error.message}</p>

  const { groupId, name, contact, rules, notes, currentLease } = tenant.data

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
      <LeaseCard
        lease={currentLease}
        historyTo={`/tenants/${tenantId}/leases`}
      />
      {lateFeeDue && <LateFeePrompt {...lateFeeDue} />}
      <ContactCard contact={contact} onEdit={() => setIsEditingContact(true)} />
      <DetailsCard
        movedIn={currentLease?.firstDay ?? null}
        moveOut={currentLease?.lastDay ?? null}
        depositCents={currentLease?.depositCents ?? null}
        rules={rules}
        notes={notes}
        onEdit={() => setIsEditingNotes(true)}
      />
      <EditContactSheet
        tenantId={tenantId}
        contact={contact}
        open={isEditingContact}
        onOpenChange={setIsEditingContact}
      />
      <EditNotesSheet
        tenantId={tenantId}
        notes={notes}
        open={isEditingNotes}
        onOpenChange={setIsEditingNotes}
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
