import type { ReactNode } from 'react'
import type { Ledger } from '../../../../worker/api/schemas/ledger'
import CardSection from '../../../components/ui/card-section'
import Item, { ItemGroup } from '../../../components/ui/item'
import LedgerRow from './ledger-row'

type LedgerCardProps = {
  title: string
  hint?: string
  actions?: ReactNode
  rows: Ledger[]
  onSelectPayment?: (row: Ledger) => void
}

export default function LedgerCard({
  title,
  hint,
  actions,
  rows,
  onSelectPayment,
}: LedgerCardProps) {
  return (
    <CardSection title={title} hint={hint} actions={actions}>
      <ItemGroup render={<ul />}>
        {rows.length === 0 && (
          <Item render={<li />} className="text-ink-muted">
            No activity yet.
          </Item>
        )}
        {rows.map((row) => (
          <LedgerRow
            key={`${row.type}-${row.id ?? row.date}`}
            row={row}
            onSelect={
              onSelectPayment && row.type === 'payment'
                ? () => onSelectPayment(row)
                : undefined
            }
          />
        ))}
      </ItemGroup>
    </CardSection>
  )
}
