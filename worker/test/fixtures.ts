import { expect } from 'vitest'
import type { TenantRules } from '../db/schema.ts'
import type { setupApi } from './client.ts'

export const defaultRules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 5000,
  lateFeeUnit: 'cents',
} satisfies TenantRules

export const createTenant = async (
  api: Awaited<ReturnType<typeof setupApi>>['api'],
) => {
  const group = await api.groups.$post({
    json: { name: 'Maple St', settings: { timeZone: 'UTC' }, defaultRules },
  })
  expect(group.status).toBe(201)
  const res = await api.tenants.$post({
    json: { groupId: (await group.json()).id, name: 'Ann' },
  })
  expect(res.status).toBe(201)
  return res.json()
}
