import { useState, type ReactNode } from 'react'
import ChipGroup from '../../../components/ui/chip-group'
import { cn } from '../../../lib/utils'
import { lateFeesInDoubt } from '../../charges/types/late-fee-question'
import { entryName, entryNote } from '../types/ledger-entry'
import { recentEntries, type LedgerFilter } from '../types/ledger-month'
import type { Statement } from '../types/statement'
import LedgerRow from './ledger-row'
import LedgerTable from './ledger-table'

type LedgerListProps = {
  statement: Statement
  // how many entries to show, newest first
  count: number
  // the way to the entries before those
  more: ReactNode
  onOpenPayment: (id: string) => void
  className?: string
}

// the entries of a ledger with their filters
export default function LedgerList({
  statement,
  count,
  more,
  onOpenPayment,
  className,
}: LedgerListProps) {
  const [filter, setFilter] = useState<LedgerFilter>('all')
  const { rows, months, paymentLogs, lateFeeAnswers, tenant } = statement
  const { today } = tenant
  const { filters, entries, hidden } = recentEntries(rows, filter, count)
  const inDoubt = lateFeesInDoubt({
    rows,
    months,
    answers: lateFeeAnswers,
    today,
  })

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {filters.length > 0 && (
        <ChipGroup
          label="Show entries"
          options={[...filters]}
          value={filter}
          onValueChange={setFilter}
        />
      )}
      <LedgerTable>
        {entries.map((entry) => {
          const { id, type, date, status } = entry
          const doubted = inDoubt.includes(entry)
          const isPayment = type === 'payment'
          return (
            <li key={id ?? `rent ${date}`}>
              <LedgerRow
                kind={isPayment ? 'payment' : 'charge'}
                cancelled={status !== 'active'}
                date={date}
                today={today}
                entry={entryName(entry)}
                note={
                  doubted
                    ? 'May not apply'
                    : entryNote(entry, id ? paymentLogs[id] : undefined)
                }
                inDoubt={doubted}
                amountCents={entry.amountCents}
                balanceCents={entry.balanceAfterCents}
                onClick={isPayment && id ? () => onOpenPayment(id) : undefined}
              />
            </li>
          )
        })}
      </LedgerTable>
      {hidden.length > 0 && more}
    </div>
  )
}
