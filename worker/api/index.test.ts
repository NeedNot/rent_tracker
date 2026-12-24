import { inspect } from 'node:util'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { setupApi } from '../test/client.ts'
import { defaultRules } from '../test/fixtures.ts'

const { api, d1 } = await setupApi()

const createGroup = async () => {
  const res = await api.groups.$post({
    json: { name: 'Maple St', settings: { timeZone: 'UTC' }, defaultRules },
  })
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
    const group = await createGroup()
    const tenant = await (
      await api.tenants.$post({ json: { groupId: group.id, name: 'Ann' } })
    ).json()
    const charge = await (
      await api.charges.$post({
        json: {
          tenantId: tenant.id,
          type: 'charge',
          amountCents: 7500,
          chargedOn: '2026-01-05',
        },
      })
    ).json()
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
