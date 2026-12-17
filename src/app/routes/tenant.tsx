import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import { CardActionLink } from '../../components/ui/card-section'
import AddChargeSheet from '../../features/charges/components/add-charge-sheet'
import { useGroup } from '../../features/groups/api/get-group'
import { useLedger } from '../../features/ledger/api/get-ledger'
import LedgerCard from '../../features/ledger/components/ledger-card'
import CreateLeaseSheet from '../../features/leases/components/create-lease-sheet'
import LogPaymentSheet from '../../features/payments/components/log-payment-sheet'
import { useTenant } from '../../features/tenants/api/get-tenant'
import BalanceCard from '../../features/tenants/components/balance-card'
import ContactCard from '../../features/tenants/components/contact-card'
import DetailsCard from '../../features/tenants/components/details-card'
import EditContactSheet from '../../features/tenants/components/edit-contact-sheet'
import EditDetailsSheet from '../../features/tenants/components/edit-details-sheet'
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
  const ledger = useLedger(tenantId)
  const [isEditingContact, setIsEditingContact] = useState(false)
  const [isEditingDetails, setIsEditingDetails] = useState(false)
  const [isAddingLease, setIsAddingLease] = useState(false)
  const [isLoggingPayment, setIsLoggingPayment] = useState(false)
  const [isAddingCharge, setIsAddingCharge] = useState(false)

  if (tenant.isPending || ledger.isPending)
    return <p className="text-ink-muted py-6">Loading…</p>
  if (tenant.isError)
    return <p className="text-danger py-6">{tenant.error.message}</p>
  if (ledger.isError)
    return <p className="text-danger py-6">{ledger.error.message}</p>

  const {
    groupId,
    name,
    contact,
    rules,
    notes,
    depositCents,
    today,
    currentLease,
    nextLease,
  } = tenant.data

  const { summary, rows } = ledger.data
  const { balanceCents } = summary
  const rentByMonth = new Map(
    rows.flatMap((row) =>
      row.type === 'rent' && row.month ? [[row.month, row.amountCents]] : [],
    ),
  )
  const status: TenantStatus = summary.isLate
    ? 'late'
    : balanceCents > 0
      ? 'owes'
      : 'paid'
  // placeholder until late fees exist
  const lateFeeDue = null as LateFeeDue | null

  return (
    <div className="flex flex-col gap-4 pb-6">
      <TenantAppBar groupId={groupId} name={name} contactName={contact?.name} />
      <BalanceCard
        status={status}
        balanceCents={balanceCents}
        rentCents={summary.rentOwedCents}
        lateFeeCents={summary.lateFeesOwedCents}
        onLogPayment={() => setIsLoggingPayment(true)}
        onAddCharge={() => setIsAddingCharge(true)}
      />
      <LedgerCard
        tenantId={tenantId}
        title="Recent activity"
        actions={
          <CardActionLink
            to={`/tenants/${tenantId}/ledger`}
            label="See full ledger"
          />
        }
        rows={rows.slice(-3).reverse()}
      />
      <LeaseCard
        lease={currentLease}
        nextLease={nextLease}
        manageTo={`/tenants/${tenantId}/leases`}
        onAdd={() => setIsAddingLease(true)}
      />
      {lateFeeDue && <LateFeePrompt {...lateFeeDue} />}
      <ContactCard contact={contact} onEdit={() => setIsEditingContact(true)} />
      <DetailsCard
        depositCents={depositCents}
        rules={rules}
        notes={notes}
        onEdit={() => setIsEditingDetails(true)}
      />
      <EditContactSheet
        tenantId={tenantId}
        contact={contact}
        open={isEditingContact}
        onOpenChange={setIsEditingContact}
      />
      <EditDetailsSheet
        tenantId={tenantId}
        name={name}
        depositCents={depositCents}
        rules={rules}
        notes={notes}
        open={isEditingDetails}
        onOpenChange={setIsEditingDetails}
      />
      <CreateLeaseSheet
        tenantId={tenantId}
        tenantName={name}
        contactName={contact?.name}
        lease={null}
        today={today}
        open={isAddingLease}
        onOpenChange={setIsAddingLease}
      />
      <LogPaymentSheet
        tenantId={tenantId}
        tenantName={name}
        balanceCents={balanceCents}
        lateFeeDue={lateFeeDue}
        gracePeriodDays={rules.gracePeriodDays}
        today={today}
        open={isLoggingPayment}
        onOpenChange={setIsLoggingPayment}
      />
      <AddChargeSheet
        tenantId={tenantId}
        tenantName={name}
        balanceCents={balanceCents}
        rules={rules}
        rentCentsFor={(month) =>
          rentByMonth.get(month) ?? currentLease?.rentCents ?? 0
        }
        today={today}
        open={isAddingCharge}
        onOpenChange={setIsAddingCharge}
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
