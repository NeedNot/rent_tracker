import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'

const { api, d1 } = await setupApi()

const createGroup = async () => {
  const res = await api.groups.$post({ json: { name: 'Maple St' } })
  return res.json()
}

const createTenant = async (groupId: string) => {
  const res = await api.tenants.$post({ json: { groupId, name: 'Ann' } })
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
      createdAt: expect.any(String),
    })
  })

  it('stores a missing contact as null', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'Ann' },
    })

    expect(await res.json()).toMatchObject({ contact: null })
  })

  it('returns 404 for an unknown group', async () => {
    const res = await api.tenants.$post({
      json: { groupId: 'grp_000000000000', name: 'Ann' },
    })

    expect(res.status).toBe(404)
  })

  it('rejects a name over 32 characters', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: { groupId: group.id, name: 'a'.repeat(33) },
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
    expect(await res.json()).toEqual(tenant)
  })

  it('returns 404 for an unknown id', async () => {
    const res = await api.tenants[':id'].$get({
      param: { id: 'ten_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const group = await createGroup()
    const tenant = await createTenant(group.id)
    await d1
      .prepare("UPDATE groups SET ownerId = 'OTHER' WHERE id = ?")
      .bind(group.id)
      .run()

    const res = await api.tenants[':id'].$get({ param: { id: tenant.id } })

    expect(res.status).toBe(404)
  })

  it('rejects a malformed id', async () => {
    const res = await api.tenants[':id'].$get({
      param: { id: 'grp_000000000000' },
    })

    expect(res.status).toBe(400)
  })
})
