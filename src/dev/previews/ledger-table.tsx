import LedgerRow from '../../features/ledger/components/ledger-row'
import LedgerTable from '../../features/ledger/components/ledger-table'
import Variant from '../variant'

type Entry = [
  date: string,
  entry: string,
  amount: number,
  balance?: number,
  note?: string,
  cancelled?: boolean,
]

// a negative amount is a payment
const entries: Entry[] = [
  [
    '2026-12-08',
    'Zelle payment',
    -950,
    undefined,
    'Logged twice, by Ana',
    true,
  ],
  ['2026-12-06', 'Late fee', 50, 650],
  ['2026-12-05', 'Zelle payment', -950, 600],
  ['2026-12-01', 'December rent', 1550, 1550],
  ['2026-11-04', 'Check payment', -1550, 0],
  ['2026-09-01', 'September rent', 1550, 1550],
  ['2026-08-12', 'Zelle payment', -1550, 0, 'Edited by Ana'],
  ['2026-08-07', 'Check payment', -1550, undefined, 'Bounced, by Sam', true],
  ['2025-12-05', 'Zelle payment', -3450, -1900],
]

export default function LedgerTablePreview() {
  return (
    <>
      <Variant name="Entries">
        <LedgerTable>
          {entries.map(([date, entry, amount, balance, note, cancelled]) => (
            <li key={`${date} ${entry}`}>
              <LedgerRow
                kind={amount < 0 ? 'payment' : 'charge'}
                cancelled={cancelled}
                date={date}
                today="2026-12-21"
                entry={entry}
                note={note}
                amountCents={Math.abs(amount) * 100}
                balanceCents={balance === undefined ? undefined : balance * 100}
                onClick={() => {}}
              />
            </li>
          ))}
        </LedgerTable>
      </Variant>
      <Variant name="Empty">
        <LedgerTable>{null}</LedgerTable>
      </Variant>
    </>
  )
}
