import { inspect } from 'node:util'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setupApi } from '../test/client.ts'
import { createTenant, defaultRules } from '../test/fixtures.ts'

const { api, d1 } = await setupApi()

const createGroup = async () => {
  const res = await api.groups.$post({
    json: { name: 'Maple St', settings: { timeZone: 'UTC' }, defaultRules },
  })
  return res.json()
}

const createCharge = async (tenantId: string) => {
  const res = await api.charges.$post({
    json: {
      tenantId,
      type: 'charge',
      amountCents: 7500,
      chargedOn: '2026-01-05',
    },
  })
  return res.json()
}

const postLease = (tenantId: string, firstDay: string, lastDay: string) =>
  api.leases.$post({
    json: { tenantId, rentCents: 100000, dueDay: 1, firstDay, lastDay },
  })

const createLease = async (...args: Parameters<typeof postLease>) => {
  const res = await postLease(...args)
  return res.json()
}

const failOn = (event: string) =>
  d1
    .prepare(
      `CREATE TRIGGER forced_failure BEFORE ${event} BEGIN SELECT RAISE(ABORT, 'forced failure'); END`,
    )
    .run()

const logged = (log: { mock: { calls: unknown[][] } }) =>
  log.mock.calls
    .flat()
    .map((arg) => inspect(arg, { depth: null }))
    .join('\n')

afterEach(async () => {
  vi.restoreAllMocks()
  await d1.prepare('DROP TRIGGER IF EXISTS forced_failure').run()
})

describe('request body limit', () => {
  it('rejects a body over 64 KB', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: {
        groupId: group.id,
        name: 'Ann',
        contact: { name: 'x'.repeat(64 * 1024) },
      },
    })

    expect(res.status).toBe(413)
    expect(await res.json()).toEqual({
      error: { message: 'Request body too large' },
    })
  })

  it('accepts a body just under 64 KB', async () => {
    const group = await createGroup()

    const res = await api.tenants.$post({
      json: {
        groupId: group.id,
        name: 'Ann',
        contact: { name: 'x'.repeat(63 * 1024) },
      },
    })

    expect(res.status).toBe(201)
  })
})

describe('unexpected database failures', () => {
  it('logs the query but not the tenant data', async () => {
    const group = await createGroup()
    await failOn('INSERT ON tenants')
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    const res = await api.tenants.$post({
      json: {
        groupId: group.id,
        name: 'Jane Private',
        contact: { phone: '555-0100' },
        notes: 'secret note',
      },
    })

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({
      error: { message: 'Internal server error' },
    })
    expect(logged(log)).toContain('insert into "tenants"')
    expect(logged(log)).toContain('forced failure')
    expect(logged(log)).not.toMatch(/Jane Private|555-0100|secret note/)
  })

  it('does not mistake a note for a constraint failure', async () => {
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)
    await failOn('UPDATE ON charges')
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: {
        note: 'CHECK constraint failed: charges_for_month_check',
      },
    })

    expect(res.status).toBe(500)
    expect(log).toHaveBeenCalledOnce()
  })
})

describe('database errors sent as a 400 or 409', () => {
  it.each([
    [
      'deleting a group with tenants',
      409,
      'FOREIGN KEY constraint failed',
      async () => {
        const { groupId } = await createTenant(api)
        return () =>
          api.groups[':groupId'].$delete({ param: { groupId: groupId } })
      },
    ],
    [
      'deleting a tenant with charges',
      409,
      'FOREIGN KEY constraint failed',
      async () => {
        const { id } = await createTenant(api)
        await createCharge(id)
        return () =>
          api.tenants[':tenantId'].$delete({ param: { tenantId: id } })
      },
    ],
    [
      'creating an overlapping lease',
      409,
      'leases_no_overlap',
      async () => {
        const { id } = await createTenant(api)
        await createLease(id, '2026-01-01', '2026-12-31')
        return () => postLease(id, '2026-06-01', '2026-06-30')
      },
    ],
    [
      'moving a lease onto another',
      409,
      'leases_no_overlap',
      async () => {
        const tenant = await createTenant(api)
        await createLease(tenant.id, '2026-01-01', '2026-06-30')
        const { id } = await createLease(tenant.id, '2026-07-01', '2026-12-31')
        return () =>
          api.leases[':id'].$patch({
            param: { id },
            json: { firstDay: '2026-06-01' },
          })
      },
    ],
    [
      'ending a lease before it starts',
      400,
      'leases_last_day_check',
      async () => {
        const tenant = await createTenant(api)
        const { id } = await createLease(tenant.id, '2026-01-01', '2026-12-31')
        return () =>
          api.leases[':id'].$patch({
            param: { id },
            json: { lastDay: '2025-12-31' },
          })
      },
    ],
    [
      'a late fee without its month',
      400,
      'charges_for_month_check',
      async () => {
        const tenant = await createTenant(api)
        const { id } = await createCharge(tenant.id)
        return () =>
          api.charges[':id'].$patch({
            param: { id },
            json: { type: 'lateFee', note: 'secret note' },
          })
      },
    ],
  ])('logs the cause of %s', async (_, status, cause, prepare) => {
    const send = await prepare()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    const res = await send()

    expect(res.status).toBe(status)
    expect(await res.json()).toEqual({ error: { message: expect.any(String) } })
    expect(warn).toHaveBeenCalledOnce()
    expect(logged(warn)).toContain(cause)
    expect(logged(warn)).not.toContain('secret note')
    expect(error).not.toHaveBeenCalled()
  })
})
