import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
import { createSecondTenant } from '../../test/second-tenant.ts'
import { createTenant } from '../../test/fixtures.ts'

const { api, d1 } = await setupApi()

const terms = {
  rentCents: 120000,
  dueDay: 1,
  firstDay: '2026-01-01',
}

describe('POST /api/leases', () => {
  it('creates a lease for the tenant', async () => {
    const tenant = await createTenant(api)

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, lastDay: '2026-12-31' },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({
      id: expect.stringMatching(/^lse_/),
      tenantId: tenant.id,
      ...terms,
      lastDay: '2026-12-31',
      closedByLeaseId: null,
      createdAt: expect.any(String),
    })
  })

  it('stores a missing lastDay as null', async () => {
    const tenant = await createTenant(api)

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

  it('rejects a malformed tenantId', async () => {
    const res = await api.leases.$post({
      json: { tenantId: 'grp_000000000000', ...terms },
    })

    expect(res.status).toBe(400)
  })

  it('rejects a firstDay before 2000', async () => {
    const tenant = await createTenant(api)

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '0026-01-01' },
    })

    expect(res.status).toBe(400)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant(api)
    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () =>
        api.leases.$post({
          json: { tenantId: tenant.id, ...terms },
        }),
      stored: () => d1.prepare('SELECT COUNT(*) AS n FROM leases').first(),
    })
  })

  it('closes the newest open lease the day before the new lease starts', async () => {
    const tenant = await createTenant(api)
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

  it("leaves another tenant's open lease alone", async () => {
    const tenant = await createTenant(api)
    const other = await createSecondTenant(api, tenant.groupId)
    await createLease(tenant.id, { firstDay: '2026-01-01' })
    const otherLease = await createLease(other.id, { firstDay: '2026-01-01' })

    await createLease(tenant.id, { firstDay: '2027-01-01' })

    expect(await storedLease(otherLease.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it("does not end a lease at another tenant's next lease", async () => {
    const tenant = await createTenant(api)
    const other = await createSecondTenant(api, tenant.groupId)
    await createLease(other.id, { firstDay: '2027-01-01' })

    const lease = await createLease(tenant.id, { firstDay: '2026-01-01' })

    expect(await storedLease(lease.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it('returns 409 and keeps the end of a newest lease that ends after the new lease starts', async () => {
    const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)
    const newest = await (
      await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })
    ).json()
    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () =>
        api.leases.$post({
          json: { tenantId: tenant.id, ...terms, firstDay: '2027-01-01' },
        }),
      stored: () =>
        d1
          .prepare('SELECT lastDay FROM leases WHERE id = ?')
          .bind(newest.id)
          .first(),
    })
  })

  it('returns 409 and keeps the newest lease open when the new lease overlaps an older one', async () => {
    const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)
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

  it('treats a null lastDay like a missing one', async () => {
    const tenant = await createTenant(api)
    const next = await (
      await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })
    ).json()

    const res = await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2025-01-01',
        lastDay: null,
      },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ lastDay: '2025-12-31' })
    const row = await d1
      .prepare('SELECT closedByLeaseId FROM leases WHERE firstDay = ?')
      .bind('2025-01-01')
      .first()
    expect(row).toEqual({ closedByLeaseId: next.id })
  })

  it('ends at the earliest later lease when several follow', async () => {
    const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, lastDay: '2025-12-31' },
    })

    expect(res.status).toBe(400)
  })
})

describe('GET /api/leases', () => {
  it("lists the tenant's leases newest first", async () => {
    const tenant = await createTenant(api)
    const other = await createTenant(api)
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
    const tenant = await createTenant(api)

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
    const tenant = await createTenant(api)
    await api.leases.$post({ json: { tenantId: tenant.id, ...terms } })
    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.leases.$get({ query: { tenantId: tenant.id } }),
    })
  })

  it('rejects a malformed tenantId', async () => {
    const res = await api.leases.$get({
      query: { tenantId: 'grp_000000000000' },
    })

    expect(res.status).toBe(400)
  })
})

const createLease = async (
  tenantId: string,
  days: { firstDay: string; lastDay?: string },
) => {
  const res = await api.leases.$post({ json: { tenantId, ...terms, ...days } })
  expect(res.status).toBe(201)
  return res.json()
}

const storedLease = (id: string) =>
  d1
    .prepare('SELECT lastDay, closedByLeaseId FROM leases WHERE id = ?')
    .bind(id)
    .first()

describe('POST /api/leases between two leases', () => {
  it.each([
    { lastDay: undefined, linked: true, end: '2026-06-30' },
    { lastDay: '2026-05-31', linked: false, end: '2026-05-31' },
  ])(
    'shortens the automatically ended lease when lastDay is $lastDay',
    async ({ lastDay, linked, end }) => {
      const tenant = await createTenant(api)
      const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
      const third = await createLease(tenant.id, { firstDay: '2026-07-01' })

      const res = await api.leases.$post({
        json: {
          tenantId: tenant.id,
          ...terms,
          firstDay: '2026-04-01',
          lastDay,
        },
      })

      expect(res.status).toBe(201)
      const second = await res.json()
      expect(second).toMatchObject({
        lastDay: end,
        closedByLeaseId: linked ? third.id : null,
      })
      expect(await storedLease(first.id)).toEqual({
        lastDay: '2026-03-31',
        closedByLeaseId: second.id,
      })
      expect(await storedLease(third.id)).toEqual({
        lastDay: null,
        closedByLeaseId: null,
      })
    },
  )

  it('adds a deleted middle lease again', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-04-01' })
    const third = await createLease(tenant.id, { firstDay: '2026-07-01' })
    await api.leases[':id'].$delete({ param: { id: second.id } })

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2026-04-01' },
    })

    expect(res.status).toBe(201)
    const again = await res.json()
    expect(again).toMatchObject({
      lastDay: '2026-06-30',
      closedByLeaseId: third.id,
    })
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-03-31',
      closedByLeaseId: again.id,
    })
  })

  it('returns 409 and keeps the automatic end when the new lease runs into the next one', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const third = await createLease(tenant.id, { firstDay: '2026-07-01' })

    const res = await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2026-04-01',
        lastDay: '2026-07-01',
      },
    })

    expect(res.status).toBe(409)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: third.id,
    })
  })

  it('returns 409 inside a manually ended lease', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, {
      firstDay: '2026-01-01',
      lastDay: '2026-06-30',
    })
    await createLease(tenant.id, { firstDay: '2026-07-01' })

    const res = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2026-04-01' },
    })

    expect(res.status).toBe(409)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: null,
    })
  })
})

describe('PATCH /api/leases/:id', () => {
  it('updates the dates', async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, { firstDay: '2026-01-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: lease.id },
      json: { firstDay: '2026-02-01', lastDay: '2026-12-31' },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      ...lease,
      firstDay: '2026-02-01',
      lastDay: '2026-12-31',
    })
  })

  it('ignores rent and returns 400 when no dates are given', async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, { firstDay: '2026-01-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: lease.id },
      json: { rentCents: 1 } as never,
    })

    expect(res.status).toBe(400)
  })

  it('clears the automatic close when lastDay is set', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    await createLease(tenant.id, { firstDay: '2026-07-01' })

    await api.leases[':id'].$patch({
      param: { id: first.id },
      json: { lastDay: '2026-05-31' },
    })

    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-05-31',
      closedByLeaseId: null,
    })
  })

  it('keeps the automatic close when the same lastDay is sent again', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-07-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: first.id },
      json: { firstDay: '2025-12-01', lastDay: '2026-06-30' },
    })

    expect(res.status).toBe(200)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: second.id,
    })
  })

  it('clears lastDay with null', async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, {
      firstDay: '2026-01-01',
      lastDay: '2026-06-30',
    })

    const res = await api.leases[':id'].$patch({
      param: { id: lease.id },
      json: { lastDay: null },
    })

    expect(res.status).toBe(200)
    expect(await storedLease(lease.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it('returns 409 and keeps the automatic close when lastDay is cleared before a later lease', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-07-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: first.id },
      json: { lastDay: null },
    })

    expect(res.status).toBe(409)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: second.id,
    })
  })

  it('keeps the automatic close when only firstDay is set', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-07-01' })

    await api.leases[':id'].$patch({
      param: { id: first.id },
      json: { firstDay: '2025-12-01' },
    })

    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: second.id,
    })
  })

  it('reopens the lease when lastDay is null', async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, {
      firstDay: '2026-01-01',
      lastDay: '2026-12-31',
    })

    const res = await api.leases[':id'].$patch({
      param: { id: lease.id },
      json: { lastDay: null },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...lease, lastDay: null })
  })

  it('clears the automatic close when lastDay is null', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, {
      firstDay: '2026-07-01',
      lastDay: '2026-08-31',
    })
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: second.id,
    })

    const res = await api.leases[':id'].$patch({
      param: { id: first.id },
      json: { firstDay: '2026-09-01', lastDay: null },
    })

    expect(res.status).toBe(200)
    expect(await storedLease(first.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it('returns 409 when lastDay is null and a later lease exists', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-07-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: first.id },
      json: { lastDay: null },
    })

    expect(res.status).toBe(409)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: second.id,
    })
  })

  it('keeps a manual lastDay when it is omitted', async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, {
      firstDay: '2026-01-01',
      lastDay: '2026-12-31',
    })

    const res = await api.leases[':id'].$patch({
      param: { id: lease.id },
      json: { firstDay: '2026-02-01' },
    })

    expect(await res.json()).toEqual({ ...lease, firstDay: '2026-02-01' })
  })

  it('rejects null for firstDay', async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, { firstDay: '2026-01-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: lease.id },
      json: { firstDay: null } as never,
    })

    expect(res.status).toBe(400)
  })

  it('returns 409 when the new dates overlap another lease', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, {
      firstDay: '2026-01-01',
      lastDay: '2026-06-30',
    })
    await createLease(tenant.id, { firstDay: '2026-07-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: first.id },
      json: { lastDay: '2026-07-15' },
    })

    expect(res.status).toBe(409)
  })

  it('moves the end of the lease it closed when firstDay moves later', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-06-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: second.id },
      json: { firstDay: '2026-07-01' },
    })

    expect(res.status).toBe(200)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: second.id,
    })
  })

  it('moves the end of the lease it closed when firstDay moves earlier', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-06-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: second.id },
      json: { firstDay: '2026-03-01' },
    })

    expect(res.status).toBe(200)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-02-28',
      closedByLeaseId: second.id,
    })
  })

  it('moves the end of the lease it closed when both dates change', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-06-01' })
    const third = await createLease(tenant.id, { firstDay: '2026-09-01' })

    await api.leases[':id'].$patch({
      param: { id: second.id },
      json: { firstDay: '2026-04-01', lastDay: '2026-07-31' },
    })

    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-03-31',
      closedByLeaseId: second.id,
    })
    expect(await storedLease(third.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it('ends the lease it closed at the lease it moves past', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, {
      firstDay: '2026-04-01',
      lastDay: '2026-06-30',
    })
    const third = await createLease(tenant.id, {
      firstDay: '2026-07-01',
      lastDay: '2026-12-31',
    })

    const res = await api.leases[':id'].$patch({
      param: { id: second.id },
      json: { firstDay: '2027-01-01', lastDay: null },
    })

    expect(res.status).toBe(200)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: third.id,
    })
    expect(await storedLease(third.id)).toEqual({
      lastDay: '2026-12-31',
      closedByLeaseId: null,
    })
  })

  it('reopens the lease it closed when it moves before that lease', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, {
      firstDay: '2026-04-01',
      lastDay: '2026-06-30',
    })

    const res = await api.leases[':id'].$patch({
      param: { id: second.id },
      json: { firstDay: '2025-06-01', lastDay: '2025-12-31' },
    })

    expect(res.status).toBe(200)
    expect(await storedLease(first.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it('returns 409 and keeps the closed lease when firstDay moves onto its start', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-06-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: second.id },
      json: { firstDay: '2026-01-01' },
    })

    expect(res.status).toBe(409)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-05-31',
      closedByLeaseId: second.id,
    })
  })

  it('leaves a manually ended previous lease alone when firstDay moves', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, {
      firstDay: '2026-01-01',
      lastDay: '2026-03-31',
    })
    const second = await createLease(tenant.id, { firstDay: '2026-06-01' })

    await api.leases[':id'].$patch({
      param: { id: second.id },
      json: { firstDay: '2026-07-01' },
    })

    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-03-31',
      closedByLeaseId: null,
    })
  })

  it('returns 400 when lastDay would fall before the stored firstDay', async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, { firstDay: '2026-06-01' })

    const res = await api.leases[':id'].$patch({
      param: { id: lease.id },
      json: { lastDay: '2026-01-31' },
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({
      error: { message: 'firstDay must be on or before lastDay' },
    })
  })

  it('returns 404 for an unknown id', async () => {
    const res = await api.leases[':id'].$patch({
      param: { id: 'lse_000000000000' },
      json: { lastDay: '2026-12-31' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a lease in another user's group", async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, { firstDay: '2026-01-01' })
    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () =>
        api.leases[':id'].$patch({
          param: { id: lease.id },
          json: { lastDay: '2026-12-31' },
        }),
      stored: () => storedLease(lease.id),
    })
  })

  it("does not move the end of a closed lease in another user's group", async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-07-01' })
    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () =>
        api.leases[':id'].$patch({
          param: { id: second.id },
          json: { firstDay: '2026-06-01' },
        }),
      stored: () => storedLease(first.id),
    })
  })
})

describe('DELETE /api/leases/:id', () => {
  it('deletes the lease', async () => {
    const tenant = await createTenant(api)
    const lease = await createLease(tenant.id, { firstDay: '2026-01-01' })

    const res = await api.leases[':id'].$delete({ param: { id: lease.id } })

    expect(res.status).toBe(204)
    expect(await storedLease(lease.id)).toBeNull()
  })

  it('reopens the lease its creation closed', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-07-01' })

    await api.leases[':id'].$delete({ param: { id: second.id } })

    expect(await storedLease(first.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it("ignores another tenant's leases when it reopens a lease", async () => {
    const tenant = await createTenant(api)
    const other = await createSecondTenant(api, tenant.groupId)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-07-01' })
    const otherLease = await createLease(other.id, { firstDay: '2027-01-01' })

    await api.leases[':id'].$delete({ param: { id: second.id } })

    const open = { lastDay: null, closedByLeaseId: null }
    expect(await storedLease(first.id)).toEqual(open)
    expect(await storedLease(otherLease.id)).toEqual(open)
  })

  it('reopens a lease that was ended at the deleted next lease', async () => {
    const tenant = await createTenant(api)
    const later = await createLease(tenant.id, { firstDay: '2026-07-01' })
    const earlier = await createLease(tenant.id, { firstDay: '2026-01-01' })

    await api.leases[':id'].$delete({ param: { id: later.id } })

    expect(await storedLease(earlier.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it('leaves neighbours alone when the lease closed nothing', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, {
      firstDay: '2026-01-01',
      lastDay: '2026-03-31',
    })
    const middle = await createLease(tenant.id, {
      firstDay: '2026-04-01',
      lastDay: '2026-06-30',
    })
    const last = await createLease(tenant.id, { firstDay: '2026-07-01' })

    await api.leases[':id'].$delete({ param: { id: middle.id } })

    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-03-31',
      closedByLeaseId: null,
    })
    expect(await storedLease(last.id)).toEqual({
      lastDay: null,
      closedByLeaseId: null,
    })
  })

  it('runs the closed lease until the next remaining lease', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-04-01' })
    const third = await createLease(tenant.id, { firstDay: '2026-07-01' })

    const res = await api.leases[':id'].$delete({ param: { id: second.id } })

    expect(res.status).toBe(204)
    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: third.id,
    })
  })

  it('runs the closed lease until the next lease when the deleted lease had a manual end', async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, {
      firstDay: '2026-04-01',
      lastDay: '2026-05-31',
    })
    const third = await createLease(tenant.id, { firstDay: '2026-07-01' })

    await api.leases[':id'].$delete({ param: { id: second.id } })

    expect(await storedLease(first.id)).toEqual({
      lastDay: '2026-06-30',
      closedByLeaseId: third.id,
    })
  })

  it('returns 404 for an unknown id', async () => {
    const res = await api.leases[':id'].$delete({
      param: { id: 'lse_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 and changes nothing for a lease in another user's group", async () => {
    const tenant = await createTenant(api)
    const first = await createLease(tenant.id, { firstDay: '2026-01-01' })
    const second = await createLease(tenant.id, { firstDay: '2026-07-01' })
    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.leases[':id'].$delete({ param: { id: second.id } }),
      stored: () =>
        Promise.all([storedLease(first.id), storedLease(second.id)]),
    })
  })
})
