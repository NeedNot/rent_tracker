import { useState } from 'react'
import { Navigate, useParams } from 'react-router'
import AppBar from '../../components/ui/app-bar'
import Card, { CardContent } from '../../components/ui/card'
import ChipGroup from '../../components/ui/chip-group'
import { useLedger } from '../../features/ledger/api/get-ledger'
import LedgerCard from '../../features/ledger/components/ledger-card'
import {
  groupLedgerByMonth,
  ledgerFilters,
  type LedgerFilter,
} from '../../features/ledger/types/ledger-month'
import { useTenant } from '../../features/tenants/api/get-tenant'
import { formatBalance } from '../../utils/currency'
import { formatMonthYear } from '../../utils/date'

export default function LedgerRoute() {
  const { tenantId } = useParams()
  if (!tenantId) return <Navigate to="/" replace />
  return <LedgerPage tenantId={tenantId} />
}

function LedgerPage({ tenantId }: { tenantId: string }) {
  const tenant = useTenant(tenantId)
  const ledger = useLedger(tenantId)
  const [filter, setFilter] = useState<LedgerFilter>('all')

  if (tenant.isPending || ledger.isPending)
    return <p className="text-ink-muted py-6">Loading…</p>
  if (tenant.isError)
    return <p className="text-danger py-6">{tenant.error.message}</p>
  if (ledger.isError)
    return <p className="text-danger py-6">{ledger.error.message}</p>

  const { summary, rows } = ledger.data
  const months = groupLedgerByMonth(rows, filter)

  return (
    <div className="flex flex-col gap-4 pb-6">
      <AppBar
        title="Ledger"
        subtitle={`${tenant.data.name} · ${formatBalance(summary.balanceCents)}`}
        backTo={`/tenants/${tenantId}`}
        backLabel="Back to tenant"
        menuLabel="Ledger options"
      />
      <ChipGroup
        variant="pills"
        label="Show entries"
        value={filter}
        onChange={setFilter}
        options={ledgerFilters}
      />
      {months.length === 0 && (
        <Card>
          <CardContent className="text-ink-muted">No entries yet.</CardContent>
        </Card>
      )}
      {months.map(({ month, balanceCents, rows }) => (
        <LedgerCard
          tenantId={tenantId}
          key={month}
          title={formatMonthYear(month)}
          hint={balanceCents === null ? undefined : formatBalance(balanceCents)}
          rows={rows}
        />
      ))}
    </div>
  )
}
