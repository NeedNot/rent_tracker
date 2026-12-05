import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'

const api = await setupApi()

const createGroup = async () => {
  const res = await api.groups.$post({ json: { name: 'Maple St' } })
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
