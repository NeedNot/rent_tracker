import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
import { defaultRules } from '../../test/fixtures.ts'

const { api, d1 } = await setupApi()

const createGroup = async () => {
  const res = await api.groups.$post({
    json: { name: 'Maple St', settings: { timeZone: 'UTC' }, defaultRules },
  })
  return res.json()
}

const createTenant = async () => {
  const group = await createGroup()
  const res = await api.tenants.$post({
    json: { groupId: group.id, name: 'Ann' },
  })
  return res.json()
}

describe('GET /api/ledger', () => {
  it("returns the tenant's rent and payments", async () => {
    const tenant = await createTenant()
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

  it("counts the tenant's charges", async () => {
    const tenant = await createTenant()
    await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type: 'lateFee',
        amountCents: 5000,
        chargedOn: '2026-01-07',
        forMonth: '2026-01',
      },
    })

    const res = await api.ledger.$get({ query: { tenantId: tenant.id } })

    const ledger = await res.json()
    expect(ledger.rows).toEqual([
      expect.objectContaining({ type: 'lateFee', month: '2026-01' }),
    ])
    expect(ledger.summary).toMatchObject({
      balanceCents: 5000,
      lateFeesOwedCents: 5000,
    })
  })

  it('returns 404 for an unknown tenant', async () => {
    const res = await api.ledger.$get({
      query: { tenantId: 'ten_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a tenant in another user's group while the user owns a different group", async () => {
    await createGroup()
    const tenant = await createTenant()
    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.ledger.$get({ query: { tenantId: tenant.id } }),
    })
  })
})
