import { expect, it } from 'vitest'
import { unpaidReason } from './unpaid-tenant'

it('says what was paid and how long rent has been due', () => {
  expect(
    unpaidReason({ paidCents: 0, dueOn: '2026-12-01' }, '2026-12-21'),
  ).toBe('Nothing paid yet, 20 days since rent was due.')
  expect(
    unpaidReason({ paidCents: 90000, dueOn: '2026-11-30' }, '2026-12-01'),
  ).toBe('$900 paid so far, 1 day since rent was due.')
  expect(
    unpaidReason({ paidCents: 0, dueOn: '2026-12-01' }, '2026-12-01'),
  ).toBe('Nothing paid yet, rent is due today.')
})
