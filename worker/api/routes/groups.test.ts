import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
import { defaultRules } from '../../test/fixtures.ts'

const { api, d1 } = await setupApi()

const settings = { timeZone: 'America/Chicago' }

const createGroup = async (name = 'Maple St') => {
  const res = await api.groups.$post({ json: { name, settings, defaultRules } })
  expect(res.status).toBe(201)
  return res.json()
}

describe('POST /api/groups', () => {
  it('creates a group', async () => {
    const res = await api.groups.$post({
      json: { name: '  Maple St  ', settings, defaultRules },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({
      id: expect.stringMatching(/^grp_/),
      name: 'Maple St',
      settings,
      defaultRules,
      createdAt: expect.any(String),
    })
  })

  it('rejects an empty name', async () => {
    const res = await api.groups.$post({
      json: { name: ' ', settings, defaultRules },
    })

    expect(res.status).toBe(400)
  })

  it('rejects an unknown time zone', async () => {
    const res = await api.groups.$post({
      json: {
        name: 'Maple St',
        settings: { timeZone: 'Mars/Olympus' },
        defaultRules,
      },
    })

    expect(res.status).toBe(400)
  })

  it('rejects a late fee that is not a whole number', async () => {
    const res = await api.groups.$post({
      json: {
        name: 'Maple St',
        settings,
        defaultRules: { ...defaultRules, lateFeeAmount: 5000.5 },
      },
    })

    expect(res.status).toBe(400)
  })

  it('accepts a late fee over 100%', async () => {
    const rules = {
      ...defaultRules,
      lateFeeAmount: 25000,
      lateFeeUnit: 'basisPoints' as const,
    }

    const res = await api.groups.$post({
      json: { name: 'Maple St', settings, defaultRules: rules },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ defaultRules: rules })
  })
})

describe('GET /api/groups', () => {
  it('lists groups oldest first', async () => {
    const first = await createGroup('First')
    const second = await createGroup('Second')

    const res = await api.groups.$get()

    expect(await res.json()).toEqual([
      { id: first.id, name: first.name },
      { id: second.id, name: second.name },
    ])
  })

  it("leaves out another user's group", async () => {
    const group = await createGroup()
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () => api.groups.$get(),
      listOmits: group.id,
    })
  })
})

describe('GET /api/groups/:id', () => {
  it('returns the group', async () => {
    const group = await createGroup()

    const res = await api.groups[':groupId'].$get({
      param: { groupId: group.id },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(group)
  })

  it("returns 404 for another user's group", async () => {
    const group = await createGroup()
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () => api.groups[':groupId'].$get({ param: { groupId: group.id } }),
    })
  })
})

describe('PATCH /api/groups/:id', () => {
  it('renames the group', async () => {
    const group = await createGroup()

    const res = await api.groups[':groupId'].$patch({
      param: { groupId: group.id },
      json: { name: 'Oak Ave' },
    })

    expect(await res.json()).toEqual({ ...group, name: 'Oak Ave' })
  })

  it("leaves the user's other groups alone", async () => {
    const group = await createGroup()
    const other = await createGroup('Elm St')

    await api.groups[':groupId'].$patch({
      param: { groupId: group.id },
      json: { name: 'Oak Ave' },
    })

    const after = await api.groups[':groupId'].$get({
      param: { groupId: other.id },
    })
    expect(await after.json()).toEqual(other)
  })

  it('replaces the settings', async () => {
    const group = await createGroup()

    const res = await api.groups[':groupId'].$patch({
      param: { groupId: group.id },
      json: { settings: { timeZone: 'Europe/London' } },
    })

    expect(await res.json()).toEqual({
      ...group,
      settings: { timeZone: 'Europe/London' },
    })
  })

  it('replaces the default rules', async () => {
    const group = await createGroup()
    const rules = {
      ...defaultRules,
      lateFeeAmount: 525,
      lateFeeUnit: 'basisPoints' as const,
    }

    const res = await api.groups[':groupId'].$patch({
      param: { groupId: group.id },
      json: { defaultRules: rules },
    })

    expect(await res.json()).toEqual({ ...group, defaultRules: rules })
  })

  it('rejects an empty body', async () => {
    const group = await createGroup()

    const res = await api.groups[':groupId'].$patch({
      param: { groupId: group.id },
      json: {},
    })

    expect(res.status).toBe(400)
  })

  it("returns 404 for another user's group", async () => {
    const group = await createGroup()
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () =>
        api.groups[':groupId'].$patch({
          param: { groupId: group.id },
          json: { name: 'Oak Ave' },
        }),
      stored: () =>
        d1
          .prepare('SELECT name FROM groups WHERE id = ?')
          .bind(group.id)
          .first(),
    })
  })
})

describe('DELETE /api/groups/:id', () => {
  it('deletes the group', async () => {
    const group = await createGroup()

    const res = await api.groups[':groupId'].$delete({
      param: { groupId: group.id },
    })

    expect(res.status).toBe(204)
    const after = await api.groups[':groupId'].$get({
      param: { groupId: group.id },
    })
    expect(after.status).toBe(404)
  })

  it("leaves the user's other groups alone", async () => {
    const group = await createGroup()
    const other = await createGroup('Elm St')

    await api.groups[':groupId'].$delete({ param: { groupId: group.id } })

    const after = await api.groups[':groupId'].$get({
      param: { groupId: other.id },
    })
    expect(await after.json()).toEqual(other)
  })

  it('refuses to delete a group that has tenants', async () => {
    const group = await createGroup()
    await api.tenants.$post({ json: { groupId: group.id, name: 'Ann' } })

    const res = await api.groups[':groupId'].$delete({
      param: { groupId: group.id },
    })

    expect(res.status).toBe(409)
    const after = await api.groups[':groupId'].$get({
      param: { groupId: group.id },
    })
    expect(after.status).toBe(200)
  })

  it("returns 404 for another user's group", async () => {
    const group = await createGroup()
    await expectOtherOwner({
      d1,
      groupId: group.id,
      call: () =>
        api.groups[':groupId'].$delete({ param: { groupId: group.id } }),
      stored: () =>
        d1.prepare('SELECT id FROM groups WHERE id = ?').bind(group.id).first(),
    })
  })
})
