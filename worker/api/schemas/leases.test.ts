import { expect, it } from 'vitest'
import { createLeaseSchema } from './leases.ts'

it.each([
  ['a malformed firstDay', '', 'Invalid ISO date'],
  ['a firstDay before 2000', '0026-01-01', 'firstDay must be in 2000 or later'],
])('returns one error for %s', (_, firstDay, message) => {
  const { error } = createLeaseSchema.safeParse({
    tenantId: 'ten_000000000000',
    rentCents: 120000,
    dueDay: 1,
    firstDay,
  })

  expect(error?.issues.map((issue) => issue.message)).toEqual([message])
})
