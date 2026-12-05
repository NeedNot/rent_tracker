import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'

const { api, d1 } = await setupApi()

const createTenant = async () => {
  const groupRes = await api.groups.$post({ json: { name: 'Maple St' } })
  const group = await groupRes.json()
  const res = await api.tenants.$post({
    json: { groupId: group.id, name: 'Ann' },
  })
  return res.json()
}

const terms = {
  rentCents: 120000,
  dueDay: 1,
  depositCents: 50000,
  firstDay: '2026-01-01',
}

describe('POST /api/leases', () => {
  it('creates a lease for the tenant', async () => {
    const tenant = await createTenant()

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, lastDay: '2026-12-31' },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({
      id: expect.stringMatching(/^lse_/),
      tenantId: tenant.id,
      ...terms,
      lastDay: '2026-12-31',
      createdAt: expect.any(String),
    })
  })

  it('stores a missing lastDay as null', async () => {
    const tenant = await createTenant()

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms },
    })

    expect(await res.json()).toMatchObject({ lastDay: null })
  })

  it('returns 404 for an unknown tenant', async () => {
    const res = await api.leases.$post({
      json: { tenantId: 'ten_000000000000', ...terms },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant()
    await d1
      .prepare("UPDATE groups SET ownerId = 'OTHER' WHERE id = ?")
      .bind(tenant.groupId)
      .run()

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms },
    })

    expect(res.status).toBe(404)
    const row = await d1.prepare('SELECT COUNT(*) AS n FROM leases').first()
    expect(row).toEqual({ n: 0 })
  })

  it('returns 409 for a lease overlapping an existing one', async () => {
    const tenant = await createTenant()
    await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2027-06-01' },
    })

    expect(res.status).toBe(409)
  })

  it('rejects lastDay before firstDay', async () => {
    const tenant = await createTenant()

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, lastDay: '2025-12-31' },
    })

    expect(res.status).toBe(400)
  })
})
