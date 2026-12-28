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

const createCharge = async (tenantId: string, chargedOn = '2026-01-05') => {
  const res = await api.charges.$post({
    json: { tenantId, type: 'charge', amountCents: 7500, chargedOn },
  })
  return res.json()
}

describe('GET /api/charges', () => {
  it("lists the tenant's charges, newest first", async () => {
    const tenant = await createTenant()
    const older = await createCharge(tenant.id, '2026-01-05')
    const newer = await createCharge(tenant.id, '2026-02-05')

    const res = await api.charges.$get({ query: { tenantId: tenant.id } })

    expect(await res.json()).toEqual([newer, older])
  })

  it('returns 404 for an unknown tenant', async () => {
    const res = await api.charges.$get({
      query: { tenantId: 'ten_000000000000' },
    })

    expect(res.status).toBe(404)
  })
})

describe('POST /api/charges', () => {
  it('starts the charge as not cancelled', async () => {
    const tenant = await createTenant()

    const charge = await createCharge(tenant.id)

    expect(charge).toMatchObject({
      tenantId: tenant.id,
      type: 'charge',
      amountCents: 7500,
      chargedOn: '2026-01-05',
      forMonth: null,
      note: null,
      cancelled: false,
    })
  })

  it('stores the month a late fee is for', async () => {
    const tenant = await createTenant()

    const res = await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type: 'lateFee',
        amountCents: 5000,
        chargedOn: '2026-01-07',
        forMonth: '2026-01',
      },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ forMonth: '2026-01' })
  })

  it.each([
    ['a late fee without a month', 'lateFee', undefined],
    ['a charge with a month', 'charge', '2026-01'],
    ['a late fee with a bad month', 'lateFee', '2026-13'],
  ] as const)('rejects %s', async (_, type, forMonth) => {
    const tenant = await createTenant()

    const res = await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type,
        amountCents: 5000,
        chargedOn: '2026-01-07',
        forMonth,
      },
    })

    expect(res.status).toBe(400)
  })

  it.each([
    ['0026-01-05', '2026-01', 400],
    ['1999-12-31', '2026-01', 400],
    ['2026-01-05', '0026-01', 400],
    ['2026-01-05', '1999-12', 400],
    ['2000-01-01', '2000-01', 201],
  ])(
    'answers a late fee charged on %s for %s with %i',
    async (chargedOn, forMonth, status) => {
      const tenant = await createTenant()

      const res = await api.charges.$post({
        json: {
          tenantId: tenant.id,
          type: 'lateFee',
          amountCents: 5000,
          chargedOn,
          forMonth,
        },
      })

      expect(res.status).toBe(status)
    },
  )

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant()

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () =>
        api.charges.$post({
          json: {
            tenantId: tenant.id,
            type: 'charge',
            amountCents: 100,
            chargedOn: '2026-01-05',
          },
        }),
      stored: () => d1.prepare('SELECT COUNT(*) AS count FROM charges').first(),
    })
  })

  it.each(['', '   '])('stores a blank note %j as null', async (note) => {
    const tenant = await createTenant()

    const res = await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type: 'charge',
        amountCents: 7500,
        chargedOn: '2026-01-05',
        note,
      },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ note: null })
  })
})

describe('PATCH /api/charges/:id', () => {
  it('cancels a charge', async () => {
    const tenant = await createTenant()
    const charge = await createCharge(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { cancelled: true },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...charge, cancelled: true })
  })

  it('turns a charge into a late fee when given a month', async () => {
    const tenant = await createTenant()
    const charge = await createCharge(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { type: 'lateFee', forMonth: '2026-01' },
    })

    expect(await res.json()).toEqual({
      ...charge,
      type: 'lateFee',
      forMonth: '2026-01',
    })
  })

  it('rejects a late fee without a month', async () => {
    const tenant = await createTenant()
    const charge = await createCharge(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { type: 'lateFee' },
    })

    expect(res.status).toBe(400)
  })

  it.each([
    ['0026-01-05', '2026-01', 400],
    ['1999-12-31', '2026-01', 400],
    ['2026-01-05', '0026-01', 400],
    ['2026-01-05', '1999-12', 400],
    ['2000-01-01', '2000-01', 200],
  ])(
    'answers a late fee charged on %s for %s with %i',
    async (chargedOn, forMonth, status) => {
      const tenant = await createTenant()
      const charge = await createCharge(tenant.id)

      const res = await api.charges[':id'].$patch({
        param: { id: charge.id },
        json: { type: 'lateFee', chargedOn, forMonth },
      })

      expect(res.status).toBe(status)
    },
  )

  describe('with a note and a month set', () => {
    const createLateFee = async () => {
      const tenant = await createTenant()
      const res = await api.charges.$post({
        json: {
          tenantId: tenant.id,
          type: 'lateFee',
          amountCents: 5000,
          chargedOn: '2026-01-07',
          forMonth: '2026-01',
          note: 'Second notice',
        },
      })
      const charge = await res.json()
      expect(charge).toMatchObject({
        note: 'Second notice',
        forMonth: '2026-01',
      })
      return charge
    }

    it.each([
      { note: null },
      { amountCents: 6000 },
      { type: 'charge' as const, forMonth: null },
    ])('changes only the given fields for %o', async (json) => {
      const charge = await createLateFee()

      const res = await api.charges[':id'].$patch({
        param: { id: charge.id },
        json,
      })

      expect(res.status).toBe(200)
      expect(await res.json()).toEqual({ ...charge, ...json })
    })
  })

  it.each(['type', 'amountCents', 'chargedOn', 'cancelled'])(
    'rejects null for %s',
    async (field) => {
      const tenant = await createTenant()
      const charge = await createCharge(tenant.id)

      const res = await api.charges[':id'].$patch({
        param: { id: charge.id },
        json: { [field]: null },
      })

      expect(res.status).toBe(400)
    },
  )

  it("returns 404 for a charge in another user's group", async () => {
    const tenant = await createTenant()
    const charge = await createCharge(tenant.id)

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () =>
        api.charges[':id'].$patch({
          param: { id: charge.id },
          json: { cancelled: true },
        }),
      stored: () =>
        d1
          .prepare('SELECT cancelled FROM charges WHERE id = ?')
          .bind(charge.id)
          .first(),
    })
  })

  it.each(['', '   ', null])('clears the note when given %j', async (note) => {
    const tenant = await createTenant()

    const created = await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type: 'charge',
        amountCents: 7500,
        chargedOn: '2026-01-05',
        note: 'Old',
      },
    })
    const charge = await created.json()

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { note },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...charge, note: null })
  })

  it('trims the note and keeps it when omitted', async () => {
    const tenant = await createTenant()

    const created = await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type: 'charge',
        amountCents: 7500,
        chargedOn: '2026-01-05',
      },
    })
    const charge = await created.json()
    const param = { id: charge.id }

    const updated = await api.charges[':id'].$patch({
      param,
      json: { note: '  New  ' },
    })
    expect(await updated.json()).toEqual({ ...charge, note: 'New' })

    const res = await api.charges[':id'].$patch({
      param,
      json: { amountCents: 8000 },
    })
    expect(await res.json()).toEqual({
      ...charge,
      note: 'New',
      amountCents: 8000,
    })
  })
})

describe('DELETE /api/charges/:id', () => {
  it('deletes the charge', async () => {
    const tenant = await createTenant()
    const charge = await createCharge(tenant.id)

    const res = await api.charges[':id'].$delete({ param: { id: charge.id } })

    expect(res.status).toBe(204)
    const list = await api.charges.$get({ query: { tenantId: tenant.id } })
    expect(await list.json()).toEqual([])
  })

  it("returns 404 for a charge in another user's group", async () => {
    const tenant = await createTenant()
    const charge = await createCharge(tenant.id)

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.charges[':id'].$delete({ param: { id: charge.id } }),
      stored: () =>
        d1
          .prepare('SELECT id FROM charges WHERE id = ?')
          .bind(charge.id)
          .first(),
    })
  })
})
