import { describe, expect, it, vi } from 'vitest'
import { setupApi } from '../../test/client.ts'
import type { TenantRules } from '../../db/schema.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
import { createTenant, defaultRules } from '../../test/fixtures.ts'

const { api, d1 } = await setupApi()

const createGroup = async (timeZone = 'UTC') => {
  const res = await api.groups.$post({
    json: { name: 'Maple St', settings: { timeZone }, defaultRules },
  })
  expect(res.status).toBe(201)
  return res.json()
}

describe('GET /api/ledger', () => {
  it("returns the tenant's rent and payments", async () => {
    const tenant = await createTenant(api)
    await api.leases.$post({
      json: {
        tenantId: tenant.id,
        rentCents: 100000,
        dueDay: 1,
        firstDay: '2026-01-01',
        lastDay: '2026-03-31',
      },
    })
    await api.payments.$post({
      json: {
        tenantId: tenant.id,
        amountCents: 50000,
        paidOn: '2026-01-05',
        method: 'check',
      },
    })

    const res = await api.ledger.$get({ query: { tenantId: tenant.id } })

    expect(res.status).toBe(200)
    const ledger = await res.json()
    expect(ledger.rows).toHaveLength(4)
    expect(ledger.rows.find((row) => row.type === 'payment')?.method).toBe(
      'check',
    )
    expect(ledger.summary.balanceCents).toBe(250000)
  })

  // Intl accepts PST but Temporal does not
  it.each([
    ['UTC', '2030-02-01', ['2030-01-01', '2030-02-01']],
    ['PST', '2030-01-31', ['2030-01-01']],
  ])("counts rent due by today's date in %s", async (timeZone, date, dates) => {
    const group = await api.groups.$post({
      json: { name: 'Maple St', settings: { timeZone }, defaultRules },
    })
    const tenant = await api.tenants.$post({
      json: { groupId: (await group.json()).id, name: 'Ann' },
    })
    const tenantId = (await tenant.json()).id
    await api.leases.$post({
      json: { tenantId, rentCents: 100000, dueDay: 1, firstDay: '2030-01-01' },
    })
    vi.useFakeTimers({
      toFake: ['Date'],
      now: new Date('2030-02-01T02:00:00Z'),
    })

    const res = await api.ledger
      .$get({ query: { tenantId } })
      .finally(() => vi.useRealTimers())

    expect(res.status).toBe(200)
    const { today, rows } = await res.json()
    expect(today).toBe(date)
    expect(rows.map((row) => row.date)).toEqual(dates)
  })

  it("returns 404 for a tenant in another user's group while the user owns a different group", async () => {
    await createGroup()
    const tenant = await createTenant(api)
    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.ledger.$get({ query: { tenantId: tenant.id } }),
    })
  })
})

const createTenantIn = async (groupId: string, rules?: TenantRules) => {
  const res = await api.tenants.$post({ json: { groupId, name: 'Ann', rules } })
  return res.json()
}

const january = { firstDay: '2026-01-01', lastDay: '2026-01-31' }

const createLease = (
  tenantId: string,
  rentCents: number,
  fields: { firstDay: string; lastDay?: string; dueDay?: number } = january,
) => api.leases.$post({ json: { tenantId, rentCents, dueDay: 1, ...fields } })

const createPayment = async (
  tenantId: string,
  amountCents: number,
  paidOn = '2026-01-05',
) => {
  const res = await api.payments.$post({
    json: { tenantId, amountCents, paidOn, method: 'check' },
  })
  return res.json()
}

const createCharge = async (
  tenantId: string,
  amountCents: number,
  chargedOn = '2026-01-10',
) => {
  const res = await api.charges.$post({
    json: { tenantId, type: 'charge', amountCents, chargedOn },
  })
  return res.json()
}

const getLedger = async (tenantId: string) => {
  const res = await api.ledger.$get({ query: { tenantId } })
  return res.json()
}

describe('GET /api/ledger rows and rules', () => {
  it('leaves out the rows of another tenant in the same group', async () => {
    const group = await createGroup()
    const ann = await createTenantIn(group.id)
    const bo = await createTenantIn(group.id)
    await createLease(ann.id, 100000)
    await createPayment(ann.id, 60000)
    await createCharge(ann.id, 7500)
    await createLease(bo.id, 200000)
    await createPayment(bo.id, 90000)
    await createCharge(bo.id, 3000)

    const rowsOf = async (tenantId: string) =>
      (await getLedger(tenantId)).rows.map((r) => [r.type, r.amountCents])

    expect(await rowsOf(ann.id)).toEqual([
      ['rent', 100000],
      ['payment', 60000],
      ['charge', 7500],
    ])
    expect(await rowsOf(bo.id)).toEqual([
      ['rent', 200000],
      ['payment', 90000],
      ['charge', 3000],
    ])
  })

  it('lists bounced and cancelled entries without counting them', async () => {
    const tenant = await createTenantIn((await createGroup()).id)
    await createLease(tenant.id, 100000)
    const bounced = await createPayment(tenant.id, 100000, '2026-01-05')
    const cancelled = await createPayment(tenant.id, 40000, '2026-01-06')
    const charge = await createCharge(tenant.id, 7500, '2026-01-07')
    await api.payments[':id'].$patch({
      param: { id: bounced.id },
      json: { status: 'bounced' },
    })
    await api.payments[':id'].$patch({
      param: { id: cancelled.id },
      json: { status: 'cancelled' },
    })
    await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { cancelled: true },
    })

    const { rows, summary } = await getLedger(tenant.id)

    expect(rows.map((r) => [r.id, r.status, r.balanceAfterCents])).toEqual([
      [null, 'active', 100000],
      [bounced.id, 'bounced', 100000],
      [cancelled.id, 'cancelled', 100000],
      [charge.id, 'cancelled', 100000],
    ])
    expect(summary).toEqual({
      balanceCents: 100000,
      rentOwedCents: 100000,
      lateFeesOwedCents: 0,
      otherOwedCents: 0,
      isLate: true,
    })
  })

  it("uses the tenant's grace period", async () => {
    const group = await createGroup()
    const isLateWith = async (gracePeriodDays: number) => {
      const tenant = await createTenantIn(group.id, {
        ...defaultRules,
        gracePeriodDays,
      })
      await createLease(tenant.id, 100000)
      return (await getLedger(tenant.id)).summary.isLate
    }

    expect(await isLateWith(5)).toBe(true)
    // about 100 years, so rent due in January 2026 stays inside it
    expect(await isLateWith(36500)).toBe(false)
  })

  it('rejects a malformed tenantId', async () => {
    const res = await api.ledger.$get({
      query: { tenantId: 'grp_000000000000' },
    })

    expect(res.status).toBe(400)
  })
})
