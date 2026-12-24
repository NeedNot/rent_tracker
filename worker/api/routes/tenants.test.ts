import { describe, expect, it, vi } from 'vitest'
import { setupApi } from '../../test/client.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
import { createSecondTenant } from '../../test/second-tenant.ts'
import { defaultRules } from '../../test/fixtures.ts'

const { api, d1 } = await setupApi()

const createGroup = async (timeZone = 'UTC') => {
  const res = await api.groups.$post({
    json: { name: 'Maple St', settings: { timeZone }, defaultRules },
  })
  expect(res.status).toBe(201)
  return res.json()
}

const createTenant = async (groupId: string) => {
  const res = await api.tenants.$post({ json: { groupId, name: 'Ann' } })
  expect(res.status).toBe(201)
  return res.json()
}

describe('POST /api/tenants', () => {
  it('creates a tenant in the group', async () => {
    const group = await createGroup()
    const contact = { email: 'ann@example.com' }

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', contact },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({
      id: expect.stringMatching(/^ten_/),
      groupId: group.id,
      name: 'Ann',
      contact,
      rules: defaultRules,
      notes: null,
      depositCents: null,
      createdAt: expect.any(String),
    })
  })

  it('stores the notes', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', notes: '  Has a dog  ' },
    })

    expect(await res.json()).toMatchObject({ notes: 'Has a dog' })
  })

  it('stores the deposit', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', depositCents: 50000 },
    })

    expect(await res.json()).toMatchObject({ depositCents: 50000 })
  })

  it('rejects a negative deposit', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', depositCents: -1 },
    })

    expect(res.status).toBe(400)
  })

  it('uses the given rules over the group defaults', async () => {
    const group = await createGroup()
    const rules = { ...defaultRules, gracePeriodDays: 0 }

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', rules },
    })

    expect(await res.json()).toMatchObject({ rules })
  })

  it('stores a missing contact as null', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann' },
    })

    expect(await res.json()).toMatchObject({ contact: null })
  })

  it('rejects an unknown contact key', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: {
        groupId: group.id,
        name: 'Ann',
        // @ts-expect-error misspelled key
        contact: { emial: 'ann@example.com' },
      },
    })

    expect(res.status).toBe(400)
  })

  it('returns 404 for an unknown group', async () => {
    const res = await api.tenants.$post({
      json: { groupId: 'grp_000000000000', name: 'Ann' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for another user's group", async () => {
    const group = await createGroup()
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () =>
        api.tenants.$post({ json: { groupId: group.id, name: 'Ann' } }),
      stored: () => d1.prepare('SELECT COUNT(*) AS n FROM tenants').first(),
    })
  })

  it('rejects a malformed groupId', async () => {
    const res = await api.tenants.$post({
      json: { groupId: 'ten_000000000000', name: 'Ann' },
    })

    expect(res.status).toBe(400)
  })

  it('rejects a name over 32 characters', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'a'.repeat(33) },
    })

    expect(res.status).toBe(400)
  })

  it.each(['', '   '])('stores blank notes %j as null', async (notes) => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', notes },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ notes: null })
  })
})

describe('GET /api/tenants', () => {
  it("lists the group's tenants oldest first", async () => {
    const group = await createGroup()
    const other = await createGroup()
    const first = await createTenant(group.id)
    const contact = { phone: '555-0100' }
    const secondRes = await api.tenants.$post({
      json: { groupId: group.id, name: 'Bo', contact },
    })
    const second = await secondRes.json()
    await createTenant(other.id)

    const res = await api.tenants.$get({ query: { groupId: group.id } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([
      { id: first.id, name: 'Ann', contact: null },
      { id: second.id, name: 'Bo', contact },
    ])
  })

  it('returns an empty list for a group with no tenants', async () => {
    const group = await createGroup()

    const res = await api.tenants.$get({ query: { groupId: group.id } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([])
  })

  it('returns 404 for an unknown group', async () => {
    const res = await api.tenants.$get({
      query: { groupId: 'grp_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for another user's group", async () => {
    const group = await createGroup()
    await createTenant(group.id)
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () => api.tenants.$get({ query: { groupId: group.id } }),
    })
  })

  it('rejects a malformed groupId', async () => {
    const res = await api.tenants.$get({
      query: { groupId: 'ten_000000000000' },
    })

    expect(res.status).toBe(400)
  })
})

describe('GET /api/tenants/:id', () => {
  it('returns the tenant', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)

    const res = await api.tenants[':id'].$get({ param: { id: tenant.id } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      ...tenant,
      today: expect.any(String),
      currentLease: null,
      nextLease: null,
    })
  })

  it('includes the lease covering today and the next one', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    const terms = { rentCents: 120000, dueDay: 1 }
    await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2020-01-01',
        lastDay: '2020-12-31',
      },
    })
    const currentRes = await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2021-01-01',
        lastDay: '2998-12-31',
      },
    })
    const current = await currentRes.json()
    const nextRes = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2999-01-01' },
    })
    const next = await nextRes.json()

    const res = await api.tenants[':id'].$get({ param: { id: tenant.id } })

    expect(await res.json()).toEqual({
      ...tenant,
      today: expect.any(String),
      currentLease: current,
      nextLease: next,
    })
  })

  it("ignores another tenant's leases", async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    const other = await createSecondTenant(api, group.id)
    const terms = { rentCents: 120000, dueDay: 1 }
    const currentRes = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2021-01-01' },
    })
    const current = await currentRes.json()
    await api.leases.$post({
      json: {
        tenantId: other.id,
        ...terms,
        firstDay: '2020-01-01',
        lastDay: '2998-12-31',
      },
    })
    await api.leases.$post({
      json: { tenantId: other.id, ...terms, firstDay: '2999-01-01' },
    })

    const res = await api.tenants[':id'].$get({ param: { id: tenant.id } })

    expect(await res.json()).toMatchObject({
      currentLease: current,
      nextLease: null,
    })
  })

  it('picks the earliest upcoming lease as the next one', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    const terms = { rentCents: 120000, dueDay: 1 }
    const soonRes = await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2998-01-01',
        lastDay: '2998-12-31',
      },
    })
    const soon = await soonRes.json()
    await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2999-01-01' },
    })

    const res = await api.tenants[':id'].$get({ param: { id: tenant.id } })

    expect(await res.json()).toMatchObject({
      currentLease: null,
      nextLease: soon,
    })
  })

  it('returns a null currentLease when no lease covers today', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    const terms = { rentCents: 120000, dueDay: 1 }
    await api.leases.$post({
      json: {
        tenantId: tenant.id,
        ...terms,
        firstDay: '2020-01-01',
        lastDay: '2020-12-31',
      },
    })
    const nextRes = await api.leases.$post({
      json: { tenantId: tenant.id, ...terms, firstDay: '2999-01-01' },
    })
    const next = await nextRes.json()

    const res = await api.tenants[':id'].$get({ param: { id: tenant.id } })

    expect(await res.json()).toEqual({
      ...tenant,
      today: expect.any(String),
      currentLease: null,
      nextLease: next,
    })
  })

  // Dec 31 at 5pm in Los Angeles is Jan 1 in UTC; Jan 1 at 5am in Tokyo is Dec 31 in UTC
  it.each([
    ['America/Los_Angeles', '2021-01-01T01:00:00Z', 'ending'],
    ['Asia/Tokyo', '2020-12-31T20:00:00Z', 'starting'],
  ] as const)(
    'picks the current lease by the date in %s',
    async (timeZone, now, expected) => {
      const group = await createGroup(timeZone)
      const tenant = await createTenant(group.id)
      const terms = { rentCents: 120000, dueDay: 1 }
      const endingRes = await api.leases.$post({
        json: {
          tenantId: tenant.id,
          ...terms,
          firstDay: '2020-01-01',
          lastDay: '2020-12-31',
        },
      })
      const startingRes = await api.leases.$post({
        json: { tenantId: tenant.id, ...terms, firstDay: '2021-01-01' },
      })
      const leases = {
        ending: await endingRes.json(),
        starting: await startingRes.json(),
      }
      vi.useFakeTimers({ toFake: ['Date'], now: new Date(now) })

      const res = await api.tenants[':id']
        .$get({ param: { id: tenant.id } })
        .finally(() => vi.useRealTimers())

      expect(await res.json()).toEqual({
        ...tenant,
        today: expected === 'ending' ? '2020-12-31' : '2021-01-01',
        currentLease: leases[expected],
        nextLease: expected === 'ending' ? leases.starting : null,
      })
    },
  )

  it('returns 404 for an unknown id', async () => {
    const res = await api.tenants[':id'].$get({
      param: { id: 'ten_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () => api.tenants[':id'].$get({ param: { id: tenant.id } }),
    })
  })

  it('rejects a malformed id', async () => {
    const res = await api.tenants[':id'].$get({
      param: { id: 'grp_000000000000' },
    })

    expect(res.status).toBe(400)
  })
})

describe('PATCH /api/tenants/:id', () => {
  it('updates the name and contact', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    const contact = { phone: '555-0100' }

    const res = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: { name: 'Bea', contact },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...tenant, name: 'Bea', contact })
  })

  it("leaves the group's other tenants alone", async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    const other = await createSecondTenant(api, group.id)

    await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: { name: 'Bea' },
    })

    const after = await api.tenants[':id'].$get({ param: { id: other.id } })
    expect(await after.json()).toMatchObject(other)
  })

  it('clears the contact', async () => {
    const group = await createGroup()
    const created = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', contact: { email: 'a@b.c' } },
    })
    const tenant = await created.json()

    const res = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: { contact: null },
    })

    expect(await res.json()).toEqual({ ...tenant, contact: null })
  })

  it('drops blank contact fields', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)

    const res = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: { contact: { name: ' ', email: '', phone: ' 555-0100 ' } },
    })

    expect(await res.json()).toEqual({
      ...tenant,
      contact: { phone: '555-0100' },
    })
  })

  it('stores an empty contact as null', async () => {
    const group = await createGroup()
    const created = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', contact: { email: 'a@b.c' } },
    })
    const tenant = await created.json()

    const res = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: { contact: { name: '' } },
    })
    const cleared = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: { contact: {} },
    })

    expect(await res.json()).toEqual({ ...tenant, contact: null })
    expect(await cleared.json()).toEqual({ ...tenant, contact: null })
  })

  it('rejects an unknown contact key and keeps the contact', async () => {
    const group = await createGroup()
    const contact = { email: 'a@b.c' }
    const created = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann', contact },
    })
    const tenant = await created.json()

    const res = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      // @ts-expect-error misspelled key
      json: { contact: { emial: 'new@b.c' } },
    })

    expect(res.status).toBe(400)
    const after = await api.tenants[':id'].$get({ param: { id: tenant.id } })
    expect(await after.json()).toMatchObject({ contact })
  })

  it('updates the deposit', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)

    const res = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: { depositCents: 75000 },
    })

    expect(await res.json()).toEqual({ ...tenant, depositCents: 75000 })
  })

  describe('with every field set', () => {
    const fields = {
      contact: { email: 'ann@example.com' },
      rules: { ...defaultRules, gracePeriodDays: 3 },
      notes: 'Has a dog',
      depositCents: 50000,
    }

    it.each([
      { notes: null },
      { depositCents: null },
      { rules: { ...defaultRules, paymentOrder: 'oldestFirst' as const } },
      { name: 'Bea' },
    ])('changes only the given field for %o', async (json) => {
      const group = await createGroup()
      const created = await api.tenants.$post({
        json: { groupId: group.id, name: 'Ann', ...fields },
      })
      const tenant = await created.json()
      expect(tenant).toMatchObject(fields)

      const res = await api.tenants[':id'].$patch({
        param: { id: tenant.id },
        json,
      })

      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ ...tenant, ...json })
    })
  })

  it.each([
    ['null for name', { name: null }],
    ['null for rules', { rules: null }],
    ['rules with fields missing', { rules: { gracePeriodDays: 3 } }],
  ])('rejects %s', async (_, json) => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)

    const res = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: json as never,
    })

    expect(res.status).toBe(400)
  })

  it('rejects an empty body', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)

    const res = await api.tenants[':id'].$patch({
      param: { id: tenant.id },
      json: {},
    })

    expect(res.status).toBe(400)
  })

  it('returns 404 for an unknown id', async () => {
    const res = await api.tenants[':id'].$patch({
      param: { id: 'ten_000000000000' },
      json: { name: 'Bea' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () =>
        api.tenants[':id'].$patch({
          param: { id: tenant.id },
          json: { name: 'Bea' },
        }),
      stored: () =>
        d1
          .prepare('SELECT name FROM tenants WHERE id = ?')
          .bind(tenant.id)
          .first(),
    })
  })

  it.each(['', '   ', null])(
    'clears the notes when given %j',
    async (notes) => {
      const group = await createGroup()

      const created = await api.tenants.$post({
        json: { groupId: group.id, name: 'Ann', notes: 'Old' },
      })
      const tenant = await created.json()

      const res = await api.tenants[':id'].$patch({
        param: { id: tenant.id },
        json: { notes },
      })

      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ ...tenant, notes: null })
    },
  )

  it('trims the notes and keeps them when omitted', async () => {
    const group = await createGroup()

    const created = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann' },
    })
    const tenant = await created.json()
    const param = { id: tenant.id }

    const updated = await api.tenants[':id'].$patch({
      param,
      json: { notes: '  New  ' },
    })
    expect(await updated.json()).toEqual({ ...tenant, notes: 'New' })

    const res = await api.tenants[':id'].$patch({
      param,
      json: { name: 'Bea' },
    })
    expect(await res.json()).toEqual({ ...tenant, notes: 'New', name: 'Bea' })
  })
})

describe('DELETE /api/tenants/:id', () => {
  it('deletes the tenant', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)

    const res = await api.tenants[':id'].$delete({ param: { id: tenant.id } })

    expect(res.status).toBe(204)
    const after = await api.tenants[':id'].$get({ param: { id: tenant.id } })
    expect(after.status).toBe(404)
  })

  it("leaves the group's other tenants alone", async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    const other = await createSecondTenant(api, group.id)

    await api.tenants[':id'].$delete({ param: { id: tenant.id } })

    const after = await api.tenants[':id'].$get({ param: { id: other.id } })
    expect(await after.json()).toMatchObject(other)
  })

  it('returns 404 for an unknown id', async () => {
    const res = await api.tenants[':id'].$delete({
      param: { id: 'ten_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () => api.tenants[':id'].$delete({ param: { id: tenant.id } }),
      stored: () =>
        d1
          .prepare('SELECT id FROM tenants WHERE id = ?')
          .bind(tenant.id)
          .first(),
    })
  })

  it('refuses to delete a tenant that has leases', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    await d1
      .prepare(
        "INSERT INTO leases (id, tenantId, rentCents, dueDay, firstDay) VALUES ('lse_000000000000', ?, 100000, 1, '2026-01-01')",
      )
      .bind(tenant.id)
      .run()

    const res = await api.tenants[':id'].$delete({ param: { id: tenant.id } })

    expect(res.status).toBe(409)
    const after = await api.tenants[':id'].$get({ param: { id: tenant.id } })
    expect(after.status).toBe(200)
  })

  it('names charges when refusing to delete a tenant that only has a charge', async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type: 'charge',
        amountCents: 5000,
        chargedOn: '2026-01-05',
      },
    })

    const res = await api.tenants[':id'].$delete({ param: { id: tenant.id } })

    expect(res.status).toBe(409)
    expect(await res.json()).toEqual({
      error: { message: 'Tenant still has leases, payments or charges' },
    })
  })
})
