import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import { useLeases } from '../../features/leases/api/get-leases'
import CreateLeaseSheet from '../../features/leases/components/create-lease-sheet'
import LeaseTimeline from '../../features/leases/components/lease-timeline'
import type { LeaseSlot } from '../../features/leases/types/lease-slot'
import { useTenant } from '../../features/tenants/api/get-tenant'
import LeaseCard from '../../features/tenants/components/lease-card'

export default function LeasesRoute() {
  const { tenantId } = useParams()
  if (!tenantId) return <Navigate to="/" replace />
  return <LeasesPage tenantId={tenantId} />
}

function LeasesPage({ tenantId }: { tenantId: string }) {
  const tenant = useTenant(tenantId)
  const leases = useLeases(tenantId)
  const [isEditing, setIsEditing] = useState(false)
  // kept after closing so the sheet doesn't change while it animates out
  const [slot, setSlot] = useState<LeaseSlot | null>(null)
  const [isFillingSlot, setIsFillingSlot] = useState(false)

  if (tenant.isPending) return <p className="text-ink-muted py-6">Loading…</p>
  if (tenant.isError)
    return <p className="text-danger py-6">{tenant.error.message}</p>

  const { name, contact, currentLease, nextLease } = tenant.data

  return (
    <div className="flex flex-col gap-4 pb-6">
      <AppBar
        title="Leases"
        subtitle={[name, contact?.name].filter(Boolean).join(' · ')}
        backTo={`/tenants/${tenantId}`}
        backLabel="Back to tenant"
        menuLabel="Lease options"
      />
      <LeaseCard
        lease={currentLease}
        nextLease={nextLease}
        onAdd={() => setIsEditing(true)}
        onChange={() => setIsEditing(true)}
      />
      {leases.isPending && <p className="text-ink-muted">Loading…</p>}
      {leases.isError && <p className="text-danger">{leases.error.message}</p>}
      {leases.data && (
        <LeaseTimeline
          leases={leases.data}
          onFill={(next) => {
            setSlot(next)
            setIsFillingSlot(true)
          }}
        />
      )}
      <CreateLeaseSheet
        tenantId={tenantId}
        tenantName={name}
        contactName={contact?.name}
        lease={nextLease ?? currentLease}
        open={isEditing}
        onOpenChange={setIsEditing}
      />
      {slot && (
        <CreateLeaseSheet
          tenantId={tenantId}
          tenantName={name}
          contactName={contact?.name}
          lease={null}
          slot={slot}
          open={isFillingSlot}
          onOpenChange={setIsFillingSlot}
        />
      )}
    </div>
  )
}
