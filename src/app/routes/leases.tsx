import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import type { Lease } from '../../../worker/api/schemas/leases'
import { useLeases } from '../../features/leases/api/get-leases'
import CreateLeaseSheet from '../../features/leases/components/create-lease-sheet'
import EditLeaseSheet from '../../features/leases/components/edit-lease-sheet'
import LeaseTimeline from '../../features/leases/components/lease-timeline'
import type { LeaseSlot } from '../../features/leases/types/lease-slot'
import { useTenant } from '../../features/tenants/api/get-tenant'
import LeaseCard from '../../features/tenants/components/lease-card'

type EditedLease = { lease: Lease; previous: Lease | null; next: Lease | null }

export default function LeasesRoute() {
  const { tenantId } = useParams()
  if (!tenantId) return <Navigate to="/" replace />
  return <LeasesPage tenantId={tenantId} />
}

function LeasesPage({ tenantId }: { tenantId: string }) {
  const tenant = useTenant(tenantId)
  const leases = useLeases(tenantId)
  const [isChangingLease, setIsChangingLease] = useState(false)
  // kept after closing so the sheet doesn't change while it animates out
  const [slot, setSlot] = useState<LeaseSlot | null>(null)
  const [isFillingSlot, setIsFillingSlot] = useState(false)
  const [edited, setEdited] = useState<EditedLease | null>(null)
  const [isEditingLease, setIsEditingLease] = useState(false)

  if (tenant.isPending) return <p className="text-ink-muted py-6">Loading…</p>
  if (tenant.isError)
    return <p className="text-danger py-6">{tenant.error.message}</p>

  const { name, contact, today, currentLease, nextLease } = tenant.data
  // a change follows the newest lease, which may start after the next one
  const newestLease =
    currentLease || nextLease
      ? (leases.data?.[0] ?? nextLease ?? currentLease)
      : null

  const editLease = (lease: Lease) => {
    if (!leases.data) return
    // newest first, so the next lease is the one above
    const index = leases.data.indexOf(lease)
    setEdited({
      lease,
      previous: leases.data[index + 1] ?? null,
      next: leases.data[index - 1] ?? null,
    })
    setIsEditingLease(true)
  }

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
        onAdd={() => setIsChangingLease(true)}
        onChange={() => setIsChangingLease(true)}
        renews={Boolean(newestLease?.lastDay)}
      />
      {leases.isPending && <p className="text-ink-muted">Loading…</p>}
      {leases.isError && <p className="text-danger">{leases.error.message}</p>}
      {leases.data && (
        <LeaseTimeline
          leases={leases.data}
          today={today}
          onFill={(next) => {
            setSlot(next)
            setIsFillingSlot(true)
          }}
          onEdit={editLease}
        />
      )}
      <CreateLeaseSheet
        tenantId={tenantId}
        tenantName={name}
        contactName={contact?.name}
        lease={newestLease}
        today={today}
        open={isChangingLease}
        onOpenChange={setIsChangingLease}
        onEditLease={
          leases.data && newestLease ? () => editLease(newestLease) : undefined
        }
      />
      {slot && (
        <CreateLeaseSheet
          tenantId={tenantId}
          tenantName={name}
          contactName={contact?.name}
          lease={null}
          today={today}
          slot={slot}
          open={isFillingSlot}
          onOpenChange={setIsFillingSlot}
        />
      )}
      {edited && (
        <EditLeaseSheet
          tenantId={tenantId}
          {...edited}
          open={isEditingLease}
          onOpenChange={setIsEditingLease}
        />
      )}
    </div>
  )
}
