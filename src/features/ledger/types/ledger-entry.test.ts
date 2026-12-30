import { expect, it } from 'vitest'
import { entryName, type LedgerEntry } from './ledger-entry'

const name = (more: Partial<LedgerEntry>) =>
  entryName({
    type: 'payment',
    month: '2026-12',
    note: null,
    ...more,
  } as LedgerEntry)

it('names an entry, with the number of a check', () => {
  expect(name({ type: 'rent' })).toBe('December rent')
  expect(name({ type: 'charge', note: 'Carpet cleaning' })).toBe(
    'Carpet cleaning',
  )
  expect(name({ method: 'zelle', note: '1042' })).toBe('Zelle payment')
  expect(name({ method: 'check', note: '1042' })).toBe('Check 1042')
  expect(name({ method: 'check', note: 'From her brother' })).toBe('Check')
})
