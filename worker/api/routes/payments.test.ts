import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
import { createSecondTenant } from '../../test/second-tenant.ts'
import { createTenant } from '../../test/fixtures.ts'

const { api, d1 } = await setupApi()

const createPayment = async (tenantId: string, paidOn = '2026-01-05') => {
  const res = await api.payments.$post({
    json: {
      tenantId,
      amountCents: 50000,
      paidOn,
      method: 'check',
    },
  })
  expect(res.status).toBe(201)
  return res.json()
}

const invalidFields = [
  ['a zero amount', 'amountCents', 0],
  ['a negative amount', 'amountCents', -100],
  ['a fractional amount', 'amountCents', 100.5],
  ['an impossible date', 'paidOn', '2026-02-30'],
  ['an unknown method', 'method', 'barter'],
  ['a note over 256 characters', 'note', 'a'.repeat(257)],
] as const

describe('GET /api/payments', () => {
  it("lists the tenant's payments, newest first", async () => {
    const tenant = await createTenant(api)
    const middle = await createPayment(tenant.id, '2026-02-05')
    const newest = await createPayment(tenant.id, '2026-03-05')
    const oldest = await createPayment(tenant.id, '2026-01-05')

    const res = await api.payments.$get({ query: { tenantId: tenant.id } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([newest, middle, oldest])
  })

  it('lists payments from the same day by when they were recorded, newest first', async () => {
    const tenant = await createTenant(api)
    const payments = [
      await createPayment(tenant.id),
      await createPayment(tenant.id),
      await createPayment(tenant.id),
    ]
    // recorded in the opposite order to their ids, so sorting by id alone fails
    const ids = payments.map((payment) => payment.id).sort()
    await d1.batch(
      ids.map((id, i) =>
        d1
          .prepare('UPDATE payments SET createdAt = ? WHERE id = ?')
          .bind(`2026-01-05T0${9 - i}:00:00.000Z`, id),
      ),
    )

    const res = await api.payments.$get({ query: { tenantId: tenant.id } })

    const list = await res.json()
    expect(list.map((payment) => payment.id)).toEqual(ids)
  })

  it("leaves out another tenant's payments", async () => {
    const tenant = await createTenant(api)
    const other = await createSecondTenant(api, tenant.groupId)
    const payment = await createPayment(tenant.id)
    await createPayment(other.id)

    const res = await api.payments.$get({ query: { tenantId: tenant.id } })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([payment])
  })

  it('returns 404 for an unknown tenant', async () => {
    const res = await api.payments.$get({
      query: { tenantId: 'ten_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant(api)

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.payments.$get({ query: { tenantId: tenant.id } }),
    })
  })
})

describe('POST /api/payments', () => {
  it('starts the payment as active', async () => {
    const tenant = await createTenant(api)

    const payment = await createPayment(tenant.id)

    expect(payment.status).toBe('active')
  })

  it('stores the submitted fields', async () => {
    const tenant = await createTenant(api)
    const json = {
      tenantId: tenant.id,
      amountCents: 12345,
      paidOn: '2026-02-03',
      method: 'zelle',
      note: 'February rent',
    } as const

    const res = await api.payments.$post({ json })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject(json)
  })

  it('stores a missing note as null', async () => {
    const tenant = await createTenant(api)

    const payment = await createPayment(tenant.id)

    expect(payment.note).toBeNull()
  })

  it.each(invalidFields)('rejects %s', async (_, field, value) => {
    const tenant = await createTenant(api)

    const res = await api.payments.$post({
      json: {
        tenantId: tenant.id,
        amountCents: 50000,
        paidOn: '2026-01-05',
        method: 'check',
        [field]: value,
      },
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toHaveProperty(`error.issues.properties.${field}`)
  })

  it('returns 404 for an unknown tenant', async () => {
    const res = await api.payments.$post({
      json: {
        tenantId: 'ten_000000000000',
        amountCents: 50000,
        paidOn: '2026-01-05',
        method: 'check',
      },
    })

    expect(res.status).toBe(404)
  })

  it.each([
    ['0026-01-05', 400],
    ['1999-12-31', 400],
    ['2000-01-01', 201],
  ])('answers a paidOn of %s with %i', async (paidOn, status) => {
    const tenant = await createTenant(api)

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

  it.each(['', '   '])('stores a blank note %j as null', async (note) => {
    const tenant = await createTenant(api)

    const res = await api.payments.$post({
      json: {
        tenantId: tenant.id,
        amountCents: 50000,
        paidOn: '2026-01-05',
        method: 'check',
        note,
      },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ note: null })
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant(api)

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
      const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)
    const payment = await createPayment(tenant.id)

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: { paidOn },
    })

    expect(res.status).toBe(status)
  })

  it.each(['cancelled', 'bounced'] as const)(
    'restores a %s payment',
    async (status) => {
      const tenant = await createTenant(api)
      const payment = await createPayment(tenant.id)
      await api.payments[':id'].$patch({
        param: { id: payment.id },
        json: { status },
      })

      const res = await api.payments[':id'].$patch({
        param: { id: payment.id },
        json: { status: 'active' },
      })

      expect(res.status).toBe(200)
      expect(await res.json()).toEqual(payment)
    },
  )

  it('updates the amount, date, method and note', async () => {
    const tenant = await createTenant(api)
    const payment = await createPayment(tenant.id)
    const updates = {
      amountCents: 60000,
      paidOn: '2026-01-09',
      method: 'cash',
      note: 'Paid in person',
    } as const

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: updates,
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...payment, ...updates })
  })

  it.each(invalidFields)('rejects %s', async (_, field, value) => {
    const tenant = await createTenant(api)
    const payment = await createPayment(tenant.id)

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: { [field]: value },
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toHaveProperty(`error.issues.properties.${field}`)
  })

  it('rejects an empty update', async () => {
    const tenant = await createTenant(api)
    const payment = await createPayment(tenant.id)

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: {},
    })

    expect(res.status).toBe(400)
  })

  it('returns 404 for an unknown payment', async () => {
    const res = await api.payments[':id'].$patch({
      param: { id: 'pay_000000000000' },
      json: { status: 'cancelled' },
    })

    expect(res.status).toBe(404)
  })

  it("leaves the tenant's other payments alone", async () => {
    const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)
    const payment = await createPayment(tenant.id)

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: { status: 'refunded' } as never,
    })

    expect(res.status).toBe(400)
  })

  describe('with a note and a status set', () => {
    const createBounced = async () => {
      const tenant = await createTenant(api)
      const { id } = await createPayment(tenant.id)
      const res = await api.payments[':id'].$patch({
        param: { id },
        json: { note: 'Paid at the door', status: 'bounced' },
      })
      const payment = await res.json()
      expect(payment).toMatchObject({
        note: 'Paid at the door',
        status: 'bounced',
      })
      return payment
    }

    it.each([{ note: null }, { amountCents: 60000 }])(
      'changes only the given field for %o',
      async (json) => {
        const payment = await createBounced()

        const res = await api.payments[':id'].$patch({
          param: { id: payment.id },
          json,
        })

        expect(res.status).toBe(200)
        expect(await res.json()).toEqual({ ...payment, ...json })
      },
    )
  })

  it.each(['amountCents', 'paidOn', 'method', 'status'])(
    'rejects null for %s',
    async (field) => {
      const tenant = await createTenant(api)
      const payment = await createPayment(tenant.id)

      const res = await api.payments[':id'].$patch({
        param: { id: payment.id },
        json: { [field]: null },
      })

      expect(res.status).toBe(400)
    },
  )

  it("returns 404 for a payment in another user's group", async () => {
    const tenant = await createTenant(api)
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

  it.each(['', '   ', null])('clears the note when given %j', async (note) => {
    const tenant = await createTenant(api)

    const created = await api.payments.$post({
      json: {
        tenantId: tenant.id,
        amountCents: 50000,
        paidOn: '2026-01-05',
        method: 'check',
        note: 'Old',
      },
    })
    const payment = await created.json()

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: { note },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...payment, note: null })
  })

  it('trims the note and keeps it when omitted', async () => {
    const tenant = await createTenant(api)

    const created = await api.payments.$post({
      json: {
        tenantId: tenant.id,
        amountCents: 50000,
        paidOn: '2026-01-05',
        method: 'check',
      },
    })
    const payment = await created.json()
    const param = { id: payment.id }

    const updated = await api.payments[':id'].$patch({
      param,
      json: { note: '  New  ' },
    })
    expect(await updated.json()).toEqual({ ...payment, note: 'New' })

    const res = await api.payments[':id'].$patch({
      param,
      json: { amountCents: 60000 },
    })
    expect(await res.json()).toEqual({
      ...payment,
      note: 'New',
      amountCents: 60000,
    })
  })
})

describe('DELETE /api/payments/:id', () => {
  it('deletes only that payment', async () => {
    const tenant = await createTenant(api)
    const payment = await createPayment(tenant.id)
    const other = await createPayment(tenant.id)

    const res = await api.payments[':id'].$delete({ param: { id: payment.id } })

    expect(res.status).toBe(204)
    const list = await api.payments.$get({ query: { tenantId: tenant.id } })
    expect(await list.json()).toEqual([other])
  })

  it('returns 404 for an unknown payment', async () => {
    const res = await api.payments[':id'].$delete({
      param: { id: 'pay_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a payment in another user's group", async () => {
    const tenant = await createTenant(api)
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
