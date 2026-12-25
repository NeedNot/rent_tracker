import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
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
  return res.json()
}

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

  it.each(['', '   '])('stores a blank note %j as null', async (note) => {
    const tenant = await createTenant()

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

  it('rejects an unknown status', async () => {
    const tenant = await createTenant()
    const payment = await createPayment(tenant.id)

    const res = await api.payments[':id'].$patch({
      param: { id: payment.id },
      json: { status: 'refunded' } as never,
    })

    expect(res.status).toBe(400)
  })

  describe('with a note and a status set', () => {
    const createBounced = async () => {
      const tenant = await createTenant()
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
      const tenant = await createTenant()
      const payment = await createPayment(tenant.id)

      const res = await api.payments[':id'].$patch({
        param: { id: payment.id },
        json: { [field]: null },
      })

      expect(res.status).toBe(400)
    },
  )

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

  it.each(['', '   ', null])('clears the note when given %j', async (note) => {
    const tenant = await createTenant()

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
    const tenant = await createTenant()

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
