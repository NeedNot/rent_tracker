import type { Ledger } from '../../../../worker/api/schemas/ledger'
import CardSection from '../../../components/ui/card-section'
import Item, { ItemGroup } from '../../../components/ui/item'
import LedgerRow from './ledger-row'

export default function RecentActivityCard({ rows }: { rows: Ledger[] }) {
  return (
    <CardSection title="Recent activity">
      <ItemGroup render={<ul />}>
        {rows.length === 0 && (
          <Item render={<li />} className="text-ink-muted">
            No activity yet.
          </Item>
        )}
        {rows.map((row) => (
          <LedgerRow key={`${row.type}-${row.id ?? row.date}`} row={row} />
        ))}
      </ItemGroup>
    </CardSection>
  )
}
