import type { ReactNode } from 'react'
import type { LedgerEntry } from '../../../../worker/api/schemas/ledger'
import CardSection from '../../../components/ui/card-section'
import Item, { ItemGroup } from '../../../components/ui/item'
import PaymentRow from '../../payments/components/payment-row'
import LedgerRow from './ledger-row'

type LedgerCardProps = {
  tenantId: string
  title: string
  hint?: string
  actions?: ReactNode
  rows: LedgerEntry[]
}

export default function LedgerCard({
  tenantId,
  title,
  hint,
  actions,
  rows,
}: LedgerCardProps) {
  return (
    <CardSection title={title} hint={hint} actions={actions}>
      <ItemGroup render={<ul />}>
        {rows.length === 0 && (
          <Item render={<li />} className="text-ink-muted">
            No activity yet.
          </Item>
        )}
        {rows.map((row) =>
          row.type === 'payment' && row.id ? (
            <PaymentRow
              key={`payment-${row.id}`}
              tenantId={tenantId}
              paymentId={row.id}
              row={row}
            />
          ) : (
            <LedgerRow key={`${row.type}-${row.id ?? row.date}`} row={row} />
          ),
        )}
      </ItemGroup>
    </CardSection>
  )
}
