import { expect, it } from 'vitest'
import type { PaymentLog } from '../../payments/types/payment-log'
import { entryName, entryNote, type LedgerEntry } from './ledger-entry'

const entry = (more: Partial<LedgerEntry>) =>
  ({
    type: 'payment',
    status: 'active',
    month: '2026-12',
    note: null,
    ...more,
  }) as LedgerEntry

it('names an entry', () => {
  const name = (more: Partial<LedgerEntry>) => entryName(entry(more))
  expect(name({ type: 'rent' })).toBe('December rent')
  expect(name({ type: 'charge', note: 'Carpet cleaning' })).toBe(
    'Carpet cleaning',
  )
  expect(name({ method: 'check', note: '1042' })).toBe('Check payment')
  expect(name({ method: null })).toBe('Payment')
})

it('says what happened to an entry, and who did it when that is known', () => {
  const on = '2026-12-08'
  const ana = { name: 'Ana Lopez', on }
  const log = (more: Partial<PaymentLog>) => ({
    added: ana,
    edited: null,
    cancelled: null,
    ...more,
  })
  const cancelled = entry({ status: 'cancelled' })

  expect(entryNote(entry({}), log({}))).toBeUndefined()
  expect(entryNote(entry({}), log({ edited: ana }))).toBe('Edited by Ana')
  expect(entryNote(cancelled, log({}))).toBe('Cancelled')
  expect(
    entryNote(cancelled, log({ cancelled: { ...ana, reason: 'loggedTwice' } })),
  ).toBe('Logged twice, by Ana')
  expect(
    entryNote(
      cancelled,
      log({ cancelled: { name: null, on, reason: 'wrongTenant' } }),
    ),
  ).toBe('Wrong tenant')
  expect(entryNote(entry({ status: 'bounced' }), undefined)).toBe('Bounced')
})
