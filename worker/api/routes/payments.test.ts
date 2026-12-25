import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
import { createSecondTenant } from '../../test/second-tenant.ts'
import { defaultRules } from '../../test/fixtures.ts'

const { api, d1 } = await setupApi()

const createTenant = async () => {
  const group = await api.groups.$post({
    json: { name: 'Maple St', settings: { timeZone: 'UTC' }, defaultRules },
  })
  const res = await api.tenants.$post({
    json: { groupId: (await group.json()).id, name: 'Ann' },
  })
  return res.json()
}

const createPayment = async (tenantId: string) => {
  const res = await api.payments.$post({
    json: {
      tenantId,
      amountCents: 50000,
      paidOn: '2026-01-05',
      method: 'check',
    },
  })
  expect(res.status).toBe(201)
  return res.json()
}

describe('GET /api/payments', () => {
  it("leaves out another tenant's payments", async () => {
    const tenant = await createTenant()
    const other = await createSecondTenant(api, tenant.groupId)
    const payment = await createPayment(tenant.id)
    await createPayment(other.id)

    const res = await api.payments.$get({ query: { tenantId: tenant.id } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([payment])
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant()

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.payments.$get({ query: { tenantId: tenant.id } }),
    })
  })
})

describe('POST /api/payments', () => {
  it('starts the payment as active', async () => {
    const tenant = await createTenant()

    const payment = await createPayment(tenant.id)

    expect(payment.status).toBe('active')
  })

  it.each([
    ['0026-01-05', 400],
    ['1999-12-31', 400],
    ['2000-01-01', 201],
  ])('answers a paidOn of %s with %i', async (paidOn, status) => {
    const tenant = await createTenant()

    const res = await api.payments.$post({
      json: {
        tenantId: tenant.id,
        amountCents: 50000,
        paidOn,
        method: 'check',
      },
    })

    expect(res.status).toBe(status)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant()

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () =>
        api.payments.$post({
          json: {
            tenantId: tenant.id,
            amountCents: 100,
            paidOn: '2026-01-05',
            method: 'cash',
          },
        }),
      stored: () =>
        d1.prepare('SELECT COUNT(*) AS count FROM payments').first(),
    })
  })
})

describe('PATCH /api/payments/:id', () => {
  it.each(['cancelled', 'bounced', 'active'] as const)(
    'sets the status to %s',
    async (status) => {
      const tenant = await createTenant()
      const payment = await createPayment(tenant.id)

      const res = await api.payments[':id'].$patch({
        param: { id: payment.id },
        json: { status },
      })

      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ ...payment, status })
    },
  )

  it.each([
    ['0026-01-05', 400],
    ['1999-12-31', 400],
    ['2000-01-01', 200],
  ])('answers a paidOn of %s with %i', async (paidOn, status) => {
    const tenant = await createTenant()
    const payment = await createPayment(tenant.id)

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: { paidOn },
    })

    expect(res.status).toBe(status)
  })

  it("leaves the tenant's other payments alone", async () => {
    const tenant = await createTenant()
    const payment = await createPayment(tenant.id)
    const other = await createPayment(tenant.id)

    await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: { status: 'bounced' },
    })

    const list = await api.payments.$get({ query: { tenantId: tenant.id } })
    expect(await list.json()).toContainEqual(other)
  })

  it('rejects an unknown status', async () => {
    const tenant = await createTenant()
    const payment = await createPayment(tenant.id)

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: { status: 'refunded' } as never,
    })

    expect(res.status).toBe(400)
  })

  it("returns 404 for a payment in another user's group", async () => {
    const tenant = await createTenant()
    const payment = await createPayment(tenant.id)

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () =>
        api.payments[':id'].$patch({
          param: { id: payment.id },
          json: { status: 'bounced' },
        }),
      stored: () =>
        d1
          .prepare('SELECT status FROM payments WHERE id = ?')
          .bind(payment.id)
          .first(),
    })
  })
})

describe('DELETE /api/payments/:id', () => {
  it('deletes only that payment', async () => {
    const tenant = await createTenant()
    const payment = await createPayment(tenant.id)
    const other = await createPayment(tenant.id)

    const res = await api.payments[':id'].$delete({ param: { id: payment.id } })

    expect(res.status).toBe(204)
    const list = await api.payments.$get({ query: { tenantId: tenant.id } })
    expect(await list.json()).toEqual([other])
  })

  it("returns 404 for a payment in another user's group", async () => {
    const tenant = await createTenant()
    const payment = await createPayment(tenant.id)

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.payments[':id'].$delete({ param: { id: payment.id } }),
      stored: () =>
        d1
          .prepare('SELECT id FROM payments WHERE id = ?')
          .bind(payment.id)
          .first(),
    })
  })
})
