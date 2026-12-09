import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import Fab from '../../components/ui/fab'
import SearchField from '../../components/ui/search-field'
import { useGroup } from '../../features/groups/api/get-group'
import GroupSummary from '../../features/groups/components/group-summary'
import { useTenants } from '../../features/tenants/api/get-tenants'
import CreateTenantSheet from '../../features/tenants/components/create-tenant-sheet'
import TenantListItem from '../../features/tenants/components/tenant-list-item'
import TenantSection from '../../features/tenants/components/tenant-section'
import { tenantStatusOrder } from '../../features/tenants/types/tenant-status'
import type { TenantSummary } from '../../features/tenants/types/tenant-summary'

export default function GroupRoute() {
  const { groupId } = useParams()
  if (!groupId) return <Navigate to="/" replace />
  return <GroupPage groupId={groupId} />
}

function GroupPage({ groupId }: { groupId: string }) {
  const group = useGroup(groupId)
  const tenants = useTenants(groupId)
  const [search, setSearch] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  if (group.isPending) return <p className="text-ink-muted py-6">Loading…</p>
  if (group.isError)
    return <p className="text-danger py-6">{group.error.message}</p>

  // placeholder balances until payments and charges exist
  const summaries: TenantSummary[] = (tenants.data ?? []).map((tenant) => ({
    id: tenant.id,
    name: tenant.name,
    contactName: tenant.contact?.name,
    status: 'paid',
    balanceCents: 0,
  }))

  const query = search.trim().toLowerCase()
  const visible = summaries.filter((tenant) =>
    [tenant.name, tenant.contactName].some((text) =>
      text?.toLowerCase().includes(query),
    ),
  )

  return (
    <div className="flex flex-col gap-6 pb-24">
      <AppBar
        title={group.data.name}
        backTo="/"
        backLabel="Back to groups"
        menuLabel="Group options"
      />
      <GroupSummary
        tenantCount={summaries.length}
        outstandingCents={summaries.reduce(
          (total, tenant) => total + Math.max(tenant.balanceCents, 0),
          0,
        )}
        statusCounts={{
          late: summaries.filter((tenant) => tenant.status === 'late').length,
          owes: summaries.filter((tenant) => tenant.status === 'owes').length,
          paid: summaries.filter((tenant) => tenant.status === 'paid').length,
        }}
      />
      <SearchField label="Search tenants" value={search} onChange={setSearch} />
      {tenants.isPending && <p className="text-ink-muted">Loading…</p>}
      {tenants.isError && (
        <p className="text-danger">{tenants.error.message}</p>
      )}
      {tenants.data && visible.length === 0 && (
        <p className="text-ink-muted mx-1">
          {query ? 'No tenants match your search.' : 'No tenants yet.'}
        </p>
      )}
      {tenantStatusOrder.map((status) => {
        const inStatus = visible.filter((tenant) => tenant.status === status)
        if (inStatus.length === 0) return null
        return (
          <TenantSection key={status} status={status}>
            {inStatus.map((tenant) => (
              <TenantListItem key={tenant.id} {...tenant} />
            ))}
          </TenantSection>
        )
      })}
      <Fab label="Add tenant" onClick={() => setIsCreating(true)} />
      <CreateTenantSheet
        groupId={groupId}
        defaultRules={group.data.defaultRules}
        open={isCreating}
        onOpenChange={setIsCreating}
      />
    </div>
  )
}
