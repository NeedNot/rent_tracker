import { expect } from 'vitest'
import type { setupApi } from './client.ts'

export async function createSecondTenant(
  api: Awaited<ReturnType<typeof setupApi>>['api'],
  groupId: string,
) {
  const res = await api.tenants.$post({ json: { groupId, name: 'Bo' } })
  expect(res.status).toBe(201)
  return res.json()
}
