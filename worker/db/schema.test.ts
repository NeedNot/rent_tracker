import { beforeEach, describe, expect, it } from 'vitest'
import { ana, sam } from '../../shared/dev-accounts.ts'
import { setupApi } from '../test/client.ts'

const { d1 } = await setupApi()

type Row = Record<string, string | number | null>

const rules = '{"paymentOrder":"rentFirst"}'

const valid = {
  groups: {
    id: 'grp_1',
    ownerId: sam.id,
    name: 'Maple St',
    settings: '{"timeZone":"UTC"}',
    defaultRules: rules,
  },
  tenants: { id: 'ten_1', groupId: 'grp_1', name: 'Ann', rules },
  leases: {
    id: 'lse_1',
    tenantId: 'ten_1',
    rentCents: 100000,
    dueDay: 1,
    firstDay: '2026-01-01',
  },
  payments: {
    id: 'pay_1',
    tenantId: 'ten_1',
    amountCents: 100,
    paidOn: '2026-01-05',
    method: 'cash',
  },
  charges: {
    id: 'chg_1',
    tenantId: 'ten_1',
    type: 'charge',
    amountCents: 100,
    chargedOn: '2026-01-05',
  },
} satisfies Record<string, Row>

type Table = keyof typeof valid

const insert = (table: Table, changes: Row = {}) => {
  const row = { ...valid[table], ...changes }
  const columns = Object.keys(row)
  return d1
    .prepare(
      `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
    )
    .bind(...Object.values(row))
    .run()
}

const parents: Record<Table, Table[]> = {
  groups: [],
  tenants: ['groups'],
  leases: ['groups', 'tenants'],
  payments: ['groups', 'tenants'],
  charges: ['groups', 'tenants'],
}

const insertParents = async (table: Table) => {
  for (const parent of parents[table]) await insert(parent)
}

describe('CHECK constraints', () => {
  it.each<[Table, string, Row]>([
    ['groups', 'groups_settings_check', { settings: 'not json' }],
    ['groups', 'groups_settings_check', { settings: 'null' }],
    ['groups', 'groups_settings_check', { settings: '{}' }],
    ['groups', 'groups_settings_check', { settings: '{"timeZone":5}' }],
    ['groups', 'groups_default_rules_check', { defaultRules: 'not json' }],
    ['groups', 'groups_default_rules_check', { defaultRules: '[]' }],
    ['tenants', 'tenants_contact_check', { contact: 'not json' }],
    ['tenants', 'tenants_contact_check', { contact: 'null' }],
    ['tenants', 'tenants_rules_check', { rules: 'not json' }],
    ['tenants', 'tenants_rules_check', { rules: '"text"' }],
    ['tenants', 'tenants_deposit_cents_check', { depositCents: 'abc' }],
    ['tenants', 'tenants_deposit_cents_check', { depositCents: 10.5 }],
    ['tenants', 'tenants_deposit_cents_check', { depositCents: -1 }],
    ['leases', 'leases_rent_cents_check', { rentCents: 'abc' }],
    ['leases', 'leases_rent_cents_check', { rentCents: 1.5 }],
    ['leases', 'leases_due_day_check', { dueDay: 1.5 }],
    ['leases', 'leases_due_day_check', { dueDay: 32 }],
    ['leases', 'leases_first_day_check', { firstDay: '0026-01-01' }],
    ['leases', 'leases_first_day_check', { firstDay: '1999-12-31' }],
    ['leases', 'leases_closed_by_lease_id_check', { closedByLeaseId: 'lse_2' }],
    [
      'leases',
      'leases_closed_by_lease_id_check',
      { lastDay: '2026-01-31', closedByLeaseId: 'lse_1' },
    ],
    ['payments', 'payments_amount_cents_check', { amountCents: 'abc' }],
    ['payments', 'payments_amount_cents_check', { amountCents: 10.5 }],
    ['charges', 'charges_amount_cents_check', { amountCents: 'abc' }],
    ['charges', 'charges_amount_cents_check', { amountCents: 10.5 }],
  ])('%s rejects a row by %s: %o', async (table, constraint, changes) => {
    await insertParents(table)

    await expect(insert(table, changes)).rejects.toThrow(
      `CHECK constraint failed: ${constraint}`,
    )
  })

  it.each<[Table, Row]>([
    ['tenants', { contact: null, depositCents: null }],
    ['tenants', { contact: '{"name":"Ann"}', depositCents: 0 }],
    ['leases', { firstDay: '2000-01-01', rentCents: 0, dueDay: 31 }],
    ['leases', { lastDay: '2026-01-31', closedByLeaseId: 'lse_2' }],
  ])('%s accepts a valid row: %o', async (table, changes) => {
    await insertParents(table)

    await expect(insert(table, changes)).resolves.toBeDefined()
  })
})

describe('members', () => {
  const add = () =>
    d1
      .prepare("INSERT INTO members (groupId, accountId) VALUES ('grp_1', ?)")
      .bind(ana.id)
      .run()

  it('has an account at most once per group', async () => {
    await insert('groups')
    await add()

    await expect(add()).rejects.toThrow('UNIQUE constraint failed')
  })

  it('goes with its group', async () => {
    await insert('groups')
    await add()

    await d1.prepare("DELETE FROM groups WHERE id = 'grp_1'").run()

    const left = await d1.prepare('SELECT * FROM members').all()
    expect(left.results).toEqual([])
  })
})

describe('lease overlap triggers', () => {
  beforeEach(async () => {
    await insertParents('leases')
    await insert('leases', { lastDay: '2026-01-31' })
  })

  it('rejects an insert that overlaps', async () => {
    await expect(
      insert('leases', { id: 'lse_2', firstDay: '2026-01-31' }),
    ).rejects.toThrow('leases_no_overlap')
  })

  it('rejects an update that overlaps', async () => {
    await insert('leases', { id: 'lse_2', firstDay: '2026-02-01' })

    await expect(
      d1.prepare("UPDATE leases SET lastDay = NULL WHERE id = 'lse_1'").run(),
    ).rejects.toThrow('leases_no_overlap')
  })
})
