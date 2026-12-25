import { describe, expect, it } from 'vitest'
import { setupApi } from '../../test/client.ts'
import { expectOtherOwner } from '../../test/other-owner.ts'
import { createSecondTenant } from '../../test/second-tenant.ts'
import { createTenant } from '../../test/fixtures.ts'

const { api, d1 } = await setupApi()

const createCharge = async (tenantId: string, chargedOn = '2026-01-05') => {
  const res = await api.charges.$post({
    json: { tenantId, type: 'charge', amountCents: 7500, chargedOn },
  })
  expect(res.status).toBe(201)
  return res.json()
}

const createLateFee = async (tenantId: string) => {
  const res = await api.charges.$post({
    json: {
      tenantId,
      type: 'lateFee',
      amountCents: 5000,
      chargedOn: '2026-01-07',
      forMonth: '2026-01',
    },
  })
  expect(res.status).toBe(201)
  return res.json()
}

const invalidFields = [
  ['a zero amount', 'amountCents', 0],
  ['a negative amount', 'amountCents', -100],
  ['a fractional amount', 'amountCents', 100.5],
  ['an impossible date', 'chargedOn', '2026-02-30'],
  ['an unknown type', 'type', 'deposit'],
  ['a note over 256 characters', 'note', 'a'.repeat(257)],
] as const

describe('GET /api/charges', () => {
  it("lists the tenant's charges, newest first", async () => {
    const tenant = await createTenant(api)
    const older = await createCharge(tenant.id, '2026-01-05')
    const newer = await createCharge(tenant.id, '2026-02-05')

    const res = await api.charges.$get({ query: { tenantId: tenant.id } })

    expect(await res.json()).toEqual([newer, older])
  })

  it("leaves out another tenant's charges", async () => {
    const tenant = await createTenant(api)
    const other = await createSecondTenant(api, tenant.groupId)
    const charge = await createCharge(tenant.id)
    await createCharge(other.id)

    const res = await api.charges.$get({ query: { tenantId: tenant.id } })

    expect(await res.json()).toEqual([charge])
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant(api)

    await expectOtherOwner({
      d1,
      groupId: tenant.groupId,
      call: () => api.charges.$get({ query: { tenantId: tenant.id } }),
    })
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
    const tenant = await createTenant(api)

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
    const tenant = await createTenant(api)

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
    const tenant = await createTenant(api)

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
      const tenant = await createTenant(api)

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

  it('stores the note', async () => {
    const tenant = await createTenant(api)

    const res = await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type: 'charge',
        amountCents: 7500,
        chargedOn: '2026-01-05',
        note: 'Broken window',
      },
    })

    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({ note: 'Broken window' })
  })

  it.each(invalidFields)('rejects %s', async (_, field, value) => {
    const tenant = await createTenant(api)

    const res = await api.charges.$post({
      json: {
        tenantId: tenant.id,
        type: 'charge',
        amountCents: 7500,
        chargedOn: '2026-01-05',
        [field]: value,
      },
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toHaveProperty(`error.issues.properties.${field}`)
  })

  it("returns 404 for a tenant in another user's group", async () => {
    const tenant = await createTenant(api)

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
    const tenant = await createTenant(api)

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
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { cancelled: true },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...charge, cancelled: true })
  })

  it("leaves the tenant's other charges alone", async () => {
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)
    const other = await createCharge(tenant.id)

    await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { cancelled: true },
    })

    const list = await api.charges.$get({ query: { tenantId: tenant.id } })
    expect(await list.json()).toContainEqual(other)
  })

  it('restores a cancelled charge', async () => {
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)
    await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { cancelled: true },
    })

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { cancelled: false },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(charge)
  })

  it('updates the amount, date and note', async () => {
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)
    const updates = {
      amountCents: 9000,
      chargedOn: '2026-01-09',
      note: 'Broken window',
    }

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: updates,
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...charge, ...updates })
  })

  it.each(invalidFields)('rejects %s', async (_, field, value) => {
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { [field]: value },
    })

    expect(res.status).toBe(400)
    expect(await res.json()).toHaveProperty(`error.issues.properties.${field}`)
  })

  it('rejects an empty update', async () => {
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: {},
    })

    expect(res.status).toBe(400)
  })

  it('returns 404 for an unknown charge', async () => {
    const res = await api.charges[':id'].$patch({
      param: { id: 'chg_000000000000' },
      json: { cancelled: true },
    })

    expect(res.status).toBe(404)
  })

  it('changes the month of a late fee', async () => {
    const tenant = await createTenant(api)
    const lateFee = await createLateFee(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: lateFee.id },
      json: { forMonth: '2026-02' },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ...lateFee, forMonth: '2026-02' })
  })

  it('rejects a month on an ordinary charge', async () => {
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: charge.id },
      json: { forMonth: '2026-01' },
    })

    expect(res.status).toBe(400)
  })

  it('turns a late fee into a charge when the month is cleared', async () => {
    const tenant = await createTenant(api)
    const lateFee = await createLateFee(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: lateFee.id },
      json: { type: 'charge', forMonth: null },
    })

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({
      ...lateFee,
      type: 'charge',
      forMonth: null,
    })
  })

  it('rejects turning a late fee into a charge that keeps its month', async () => {
    const tenant = await createTenant(api)
    const lateFee = await createLateFee(tenant.id)

    const res = await api.charges[':id'].$patch({
      param: { id: lateFee.id },
      json: { type: 'charge' },
    })

    expect(res.status).toBe(400)
  })

  it('turns a charge into a late fee when given a month', async () => {
    const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)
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
      const tenant = await createTenant(api)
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
      const tenant = await createTenant(api)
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
      const tenant = await createTenant(api)
      const charge = await createCharge(tenant.id)

      const res = await api.charges[':id'].$patch({
        param: { id: charge.id },
        json: { [field]: null },
      })

      expect(res.status).toBe(400)
    },
  )

  it("returns 404 for a charge in another user's group", async () => {
    const tenant = await createTenant(api)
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
    const tenant = await createTenant(api)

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
    const tenant = await createTenant(api)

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
  it('deletes only that charge', async () => {
    const tenant = await createTenant(api)
    const charge = await createCharge(tenant.id)
    const other = await createCharge(tenant.id)

    const res = await api.charges[':id'].$delete({ param: { id: charge.id } })

    expect(res.status).toBe(204)
    const list = await api.charges.$get({ query: { tenantId: tenant.id } })
    expect(await list.json()).toEqual([other])
  })

  it('returns 404 for an unknown charge', async () => {
    const res = await api.charges[':id'].$delete({
      param: { id: 'chg_000000000000' },
    })

    expect(res.status).toBe(404)
  })

  it("returns 404 for a charge in another user's group", async () => {
    const tenant = await createTenant(api)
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
