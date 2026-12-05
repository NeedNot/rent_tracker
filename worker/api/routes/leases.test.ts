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

  it('closes the newest open lease the day before the new lease starts', async () => {
    const tenant = await createTenant()
    const oldest = await (
      await api.leases.$post({
        json: {
          tenantId: tenant.id,
          ...terms,
          firstDay: '2025-01-01',
          lastDay: '2025-12-31',
        },
      })
    ).json()
    const newest = await (
      await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })
    ).json()

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2027-01-01' },
    })

    expect(res.status).toBe(201)
    const rows = await d1
      .prepare('SELECT id, lastDay FROM leases WHERE id IN (?, ?)')
      .bind(oldest.id, newest.id)
      .all()
    expect(rows.results).toEqual(
      expect.arrayContaining([
        { id: oldest.id, lastDay: '2025-12-31' },
        { id: newest.id, lastDay: '2026-12-31' },
      ]),
    )
  })

  it('returns 409 and keeps the end of a newest lease that ends after the new lease starts', async () => {
    const tenant = await createTenant()
    const newest = await (
      await api.leases.$post({
        json: { tenantId: tenant.id, ...terms, lastDay: '2027-06-30' },
      })
    ).json()

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2027-03-01' },
    })

    expect(res.status).toBe(409)
    const row = await d1
      .prepare('SELECT lastDay FROM leases WHERE id = ?')
      .bind(newest.id)
      .first()
    expect(row).toEqual({ lastDay: '2027-06-30' })
  })

  it('leaves a newest lease that already ended before the new lease', async () => {
    const tenant = await createTenant()
    const newest = await (
      await api.leases.$post({
        json: { tenantId: tenant.id, ...terms, lastDay: '2026-06-30' },
      })
    ).json()

    await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2027-01-01' },
    })

    const row = await d1
      .prepare('SELECT lastDay FROM leases WHERE id = ?')
      .bind(newest.id)
      .first()
    expect(row).toEqual({ lastDay: '2026-06-30' })
  })

  it("does not close a lease when the tenant is in another user's group", async () => {
    const tenant = await createTenant()
    const newest = await (
      await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })
    ).json()
    await d1
      .prepare("UPDATE groups SET ownerId = 'OTHER' WHERE id = ?")
      .bind(tenant.groupId)
      .run()

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2027-01-01' },
    })

    expect(res.status).toBe(404)
    const row = await d1
      .prepare('SELECT lastDay FROM leases WHERE id = ?')
      .bind(newest.id)
      .first()
    expect(row).toEqual({ lastDay: null })
  })

  it('returns 409 and keeps the newest lease open when the new lease overlaps an older one', async () => {
    const tenant = await createTenant()
    await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2025-01-01',
        lastDay: '2025-12-31',
      },
    })
    const newest = await (
      await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })
    ).json()

    const res = await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2025-06-01',
        lastDay: '2025-07-01',
      },
    })

    expect(res.status).toBe(409)
    const row = await d1
      .prepare('SELECT lastDay FROM leases WHERE id = ?')
      .bind(newest.id)
      .first()
    expect(row).toEqual({ lastDay: null })
  })

  it('ends a lease without lastDay the day before the next lease starts', async () => {
    const tenant = await createTenant()
    const next = await (
      await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })
    ).json()

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2025-01-01' },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ lastDay: '2025-12-31' })
    const row = await d1
      .prepare('SELECT lastDay FROM leases WHERE id = ?')
      .bind(next.id)
      .first()
    expect(row).toEqual({ lastDay: null })
  })

  it('ends at the earliest later lease when several follow', async () => {
    const tenant = await createTenant()
    await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, lastDay: '2026-12-31' },
    })
    await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2027-01-01' },
    })

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2025-01-01' },
    })

    expect(await res.json()).toMatchObject({ lastDay: '2025-12-31' })
  })

  it('returns 409 when an explicit lastDay runs into the next lease', async () => {
    const tenant = await createTenant()
    await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })

    const res = await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2025-01-01',
        lastDay: '2026-01-01',
      },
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

describe('GET /api/leases', () => {
  it("lists the tenant's leases newest first", async () => {
    const tenant = await createTenant()
    const other = await createTenant()
    const oldRes = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, lastDay: '2026-06-30' },
    })
    const newRes = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2026-07-01' },
    })
    await api.leases.$post({ json: { tenantId: other.id, ...terms } })

    const res = await api.leases.$get({ query: { tenantId: tenant.id } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([await newRes.json(), await oldRes.json()])
  })

  it('returns an empty list for a tenant with no leases', async () => {
    const tenant = await createTenant()

    const res = await api.leases.$get({ query: { tenantId: tenant.id } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([])
  })

  it('returns 404 for an unknown tenant', async () => {
    const res = await api.leases.$get({
      query: { tenantId: 'ten_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant()
    await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })
    await d1
      .prepare(
        "UPDATE groups SET ownerId = 'OTHER' WHERE id = (SELECT groupId FROM tenants WHERE id = ?)",
      )
      .bind(tenant.id)
      .run()

    const res = await api.leases.$get({ query: { tenantId: tenant.id } })

    expect(res.status).toBe(404)
  })

  it('rejects a malformed tenantId', async () => {
    const res = await api.leases.$get({
      query: { tenantId: 'grp_000000000000' },
    })

    expect(res.status).toBe(400)
  })
})
