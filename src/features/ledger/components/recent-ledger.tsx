import { useState } from 'react'
import ButtonLink from '../../../components/ui/button-link'
import ChipGroup from '../../../components/ui/chip-group'
import SectionHead from '../../../components/ui/section-head'
import { entryName, entryNote, type LedgerEntry } from '../types/ledger-entry'
import { recentEntries, type LedgerFilter } from '../types/ledger-month'
import LedgerRow from './ledger-row'
import LedgerTable from './ledger-table'

type RecentLedgerProps = {
  // oldest first
  rows: LedgerEntry[]
  today: string
  // the page with every entry
  to: string
  onOpenEntry: (entry: LedgerEntry) => void
}

export default function RecentLedger({
  rows,
  today,
  to,
  onOpenEntry,
}: RecentLedgerProps) {
  const [filter, setFilter] = useState<LedgerFilter>('all')
  const { filters, entries, hidden } = recentEntries(rows, filter, 8)

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <SectionHead>Ledger</SectionHead>
        {filters.length > 0 && (
          <ChipGroup
            label="Show entries"
            options={[...filters]}
            value={filter}
            onValueChange={setFilter}
          />
        )}
      </div>
      <LedgerTable>
        {entries.map((entry) => (
          <li key={entry.id ?? `rent ${entry.date}`}>
            <LedgerRow
              kind={entry.type === 'payment' ? 'payment' : 'charge'}
              status={entry.status}
              date={entry.date}
              today={today}
              entry={entryName(entry)}
              note={entryNote(entry)}
              amountCents={entry.amountCents}
              balanceCents={entry.balanceAfterCents}
              onClick={() => onOpenEntry(entry)}
            />
          </li>
        ))}
      </LedgerTable>
      {hidden.length > 0 && (
        <ButtonLink to={to} variant="link" className="mx-auto">
          Show earlier entries
        </ButtonLink>
      )}
    </section>
  )
}
