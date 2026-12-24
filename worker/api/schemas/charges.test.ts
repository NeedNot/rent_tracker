import { expect, it } from 'vitest'
import { createChargeSchema } from './charges.ts'

const forMonthMessage =
  'forMonth is required for late fees and must be null otherwise'

it.each([
  ['a late fee without a month', 'lateFee', null, forMonthMessage],
  ['a charge with a month', 'charge', '2026-01', forMonthMessage],
  ['a malformed month', 'lateFee', '2026-13', 'Expected YYYY-MM'],
])('explains why %s is rejected', (_, type, forMonth, message) => {
  const { error } = createChargeSchema.safeParse({
    tenantId: 'ten_000000000000',
    type,
    amountCents: 5000,
    chargedOn: '2026-01-07',
    forMonth,
  })

  expect(error?.issues.map((issue) => issue.message)).toEqual([message])
})
