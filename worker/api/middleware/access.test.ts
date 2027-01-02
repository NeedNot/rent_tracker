import { beforeEach, describe, expect, it } from 'vitest'
import { ana, casey, jordan, sam } from '../../../shared/dev-accounts.ts'
import { setupApi } from '../../test/client.ts'
import { createTenant } from '../../test/fixtures.ts'

const { apiAs, d1 } = await setupApi()

// Sam owns the group, Ana manages it, Jordan was removed and Casey was never in it
const people = {
  owner: apiAs(sam.id),
  manager: apiAs(ana.id),
  removed: apiAs(jordan.id),
  stranger: apiAs(casey.id),
}

let groupId: string
let tenantId: string

beforeEach(async () => {
  const tenant = await createTenant(people.owner)
  groupId = tenant.groupId
  tenantId = tenant.id
  // a group the other two do manage, so a check that only asks "manages any" fails
  const other = await createTenant(people.manager)
  const join = d1.prepare(
    'INSERT INTO members (groupId, accountId, removedAt) VALUES (?, ?, ?)',
  )
  await d1.batch([
    join.bind(other.groupId, jordan.id, null),
    join.bind(other.groupId, casey.id, null),
    join.bind(groupId, ana.id, null),
    join.bind(groupId, jordan.id, '2026-12-09T00:00:00.000Z'),
  ])
})

type Api = typeof people.owner

const payment = {
  amountCents: 100,
  paidOn: '2026-01-05',
  method: 'cash',
} as const

const charge = {
  type: 'charge',
  amountCents: 100,
  chargedOn: '2026-01-05',
} as const

const lease = { rentCents: 100, dueDay: 1, firstDay: '2026-01-01' }

describe('who gets in', () => {
  it.each([
    ['owner', 200, 200],
    ['manager', 200, 200],
    ['removed', 403, 404],
    ['stranger', 404, 404],
  ] as const)('%s', async (person, byId, byQuery) => {
    const api = people[person]
    const query = { tenantId }

    const ids = await Promise.all([
      api.groups[':groupId'].$get({ param: { groupId } }),
      api.groups[':groupId'].$patch({
        param: { groupId },
        json: { name: 'A' },
      }),
      api.tenants[':tenantId'].$get({ param: { tenantId } }),
      api.tenants[':tenantId'].$patch({
        param: { tenantId },
        json: { name: 'B' },
      }),
    ])
    const queries = await Promise.all([
      api.tenants.$get({ query: { groupId } }),
      api.ledger.$get({ query }),
      api.leases.$get({ query }),
      api.payments.$get({ query }),
      api.charges.$get({ query }),
    ])

    expect(ids.map((res) => res.status)).toEqual(ids.map(() => byId))
    expect(queries.map((res) => res.status)).toEqual(queries.map(() => byQuery))
  })

  it.each([
    ['owner', 201],
    ['manager', 201],
    ['removed', 404],
    ['stranger', 404],
  ] as const)('%s saving something new', async (person, status) => {
    const api = people[person]

    const saves = [
      await api.tenants.$post({ json: { groupId, name: 'Bo' } }),
      await api.leases.$post({ json: { tenantId, ...lease } }),
      await api.payments.$post({ json: { tenantId, ...payment } }),
      await api.charges.$post({ json: { tenantId, ...charge } }),
    ]

    expect(saves.map((res) => res.status)).toEqual(saves.map(() => status))
  })

  it.each([
    ['owner', true],
    ['manager', true],
    ['removed', false],
    ['stranger', false],
  ] as const)('%s has the group in the list: %s', async (person, listed) => {
    const res = await people[person].groups.$get()
    const ids = (await res.json()).map(({ id }) => id)

    expect(ids.includes(groupId)).toBe(listed)
  })
})

it('tells someone who was removed which group it was', async () => {
  const res = await people.removed.tenants[':tenantId'].$get({
    param: { tenantId },
  })

  expect(await res.json()).toEqual({
    error: {
      message: 'You were removed from this group',
      removedFrom: 'Maple St',
    },
  })
})

it('only lets the owner delete the group', async () => {
  const remove = (api: Api) =>
    api.groups[':groupId'].$delete({ param: { groupId } })
  await people.owner.tenants[':tenantId'].$delete({ param: { tenantId } })

  expect((await remove(people.manager)).status).toBe(403)
  expect((await remove(people.owner)).status).toBe(204)
})
