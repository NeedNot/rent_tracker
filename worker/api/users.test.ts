import { describe, expect, it } from 'vitest'
import { setupApi } from '../test/client.ts'
import { defaultRules } from '../test/fixtures.ts'

const { apiAs } = await setupApi()
const ann = apiAs('ANN')
const bob = apiAs('BOB')

const createTenant = async (api: typeof ann) => {
  const group = await api.groups.$post({
    json: { name: 'Maple St', settings: { timeZone: 'UTC' }, defaultRules },
  })
  const tenant = await api.tenants.$post({
    json: { groupId: (await group.json()).id, name: 'Tenant' },
  })
  expect(tenant.status).toBe(201)
  return tenant.json()
}

describe('two users', () => {
  it('each see only their own groups', async () => {
    const annTenant = await createTenant(ann)
    const bobTenant = await createTenant(bob)

    const annGroups = await (await ann.groups.$get()).json()
    const bobGroups = await (await bob.groups.$get()).json()

    expect(annGroups.map((group) => group.id)).toEqual([annTenant.groupId])
    expect(bobGroups.map((group) => group.id)).toEqual([bobTenant.groupId])
  })

  it("cannot open each other's ledger", async () => {
    const annTenant = await createTenant(ann)
    await createTenant(bob)
    const query = { tenantId: annTenant.id }

    expect((await ann.ledger.$get({ query })).status).toBe(200)
    expect((await bob.ledger.$get({ query })).status).toBe(404)
  })
})
