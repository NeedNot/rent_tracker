import type { LedgerEntry } from '../../../../worker/api/schemas/ledger'

export const ledgerFilters = [
  { value: 'all', label: 'All' },
  { value: 'payments', label: 'Payments' },
  { value: 'charges', label: 'Charges' },
] as const

export type LedgerFilter = (typeof ledgerFilters)[number]['value']

const matches: Record<LedgerFilter, (row: LedgerEntry) => boolean> = {
  all: () => true,
  payments: (row) => row.type === 'payment',
  charges: (row) => row.type !== 'payment',
}

// newest first; only the filters that hide something are offered
export const recentEntries = (
  rows: LedgerEntry[],
  filter: LedgerFilter,
  count: number,
) => {
  const shown = rows.filter(matches[filter]).toReversed()
  return {
    filters:
      rows.some(matches.payments) && rows.some(matches.charges)
        ? ledgerFilters
        : [],
    entries: shown.slice(0, count),
    hidden: shown.slice(count),
  }
}

export type LedgerMonth = {
  // "2026-12"
  month: string
  // balance after the month's last entry, whatever the filter hides
  balanceCents: number | null
  // newest first
  rows: LedgerEntry[]
}

// rows come oldest first, as the API sends them; months come out newest first
export const groupLedgerByMonth = (
  rows: LedgerEntry[],
  filter: LedgerFilter,
): LedgerMonth[] => {
  const months: LedgerMonth[] = []
  for (const row of rows.toReversed()) {
    const month = row.date.slice(0, 7)
    let current = months.at(-1)
    if (current?.month !== month) {
      current = { month, balanceCents: row.balanceAfterCents, rows: [] }
      months.push(current)
    }
    if (matches[filter](row)) current.rows.push(row)
  }
  return months.filter((m) => m.rows.length > 0)
}
