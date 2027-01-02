import { sql } from 'drizzle-orm'
import {
  sqliteTable,
  text,
  integer,
  index,
  check,
  primaryKey,
  type SQLiteColumn,
} from 'drizzle-orm/sqlite-core'
import { prefixedId } from './id.ts'

export const nowIso = sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`

export type GroupSettings = {
  timeZone: string
}

export type TenantRules = {
  paymentOrder: 'rentFirst' | 'oldestFirst'
  gracePeriodDays: number
  // integer: cents, or basis points (1/100 of a percent)
  lateFeeAmount: number
  lateFeeUnit: 'cents' | 'basisPoints'
}

const isInteger = (column: SQLiteColumn) => sql`typeof(${column}) = 'integer'`

const isJsonObject = (column: SQLiteColumn) =>
  sql`json_valid(${column}) AND json_type(${column}) = 'object'`

export const accounts = sqliteTable('accounts', {
  id: text().primaryKey().$defaultFn(prefixedId('acc')),
  name: text().notNull(),
  email: text().notNull().unique(),
  createdAt: text().notNull().default(nowIso),
})

export const groups = sqliteTable(
  'groups',
  {
    id: text().primaryKey().$defaultFn(prefixedId('grp')),
    ownerId: text()
      .notNull()
      .references(() => accounts.id, { onDelete: 'restrict' }),
    name: text().notNull(),
    settings: text({ mode: 'json' }).$type<GroupSettings>().notNull(),
    defaultRules: text({ mode: 'json' }).$type<TenantRules>().notNull(),
    createdAt: text().notNull().default(nowIso),
  },
  (t) => [
    index('groups_owner_id_idx').on(t.ownerId),
    check(
      'groups_settings_check',
      sql`${isJsonObject(t.settings)} AND json_type(${t.settings}, '$.timeZone') IS 'text'`,
    ),
    check('groups_default_rules_check', isJsonObject(t.defaultRules)),
  ],
)

export const groupsPublic = {
  id: groups.id,
  name: groups.name,
  settings: groups.settings,
  defaultRules: groups.defaultRules,
  createdAt: groups.createdAt,
}

// the group's managers; its owner is groups.ownerId
export const members = sqliteTable(
  'members',
  {
    groupId: text()
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    accountId: text()
      .notNull()
      .references(() => accounts.id, { onDelete: 'restrict' }),
    joinedAt: text().notNull().default(nowIso),
    // set when someone else removed them; whoever leaves loses the row
    removedAt: text(),
  },
  (t) => [
    primaryKey({ columns: [t.groupId, t.accountId] }),
    index('members_account_id_idx').on(t.accountId),
  ],
)

export type TenantContact = {
  name?: string
  email?: string
  phone?: string
}

// date() normalizes overflow like 2026-02-30, so only real YYYY-MM-DD days round-trip
const isCalendarDate = (column: SQLiteColumn) =>
  sql`${column} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(${column}) IS ${column}`

export const tenants = sqliteTable(
  'tenants',
  {
    id: text().primaryKey(),
    groupId: text()
      .notNull()
      .references(() => groups.id, { onDelete: 'restrict' }),
    name: text().notNull(),
    contact: text({ mode: 'json' }).$type<TenantContact>(),
    rules: text({ mode: 'json' }).$type<TenantRules>().notNull(),
    notes: text(),
    depositCents: integer(),
    createdAt: text().notNull().default(nowIso),
  },
  (t) => [
    index('tenants_group_id_idx').on(t.groupId),
    check(
      'tenants_contact_check',
      sql`${t.contact} IS NULL OR (${isJsonObject(t.contact)})`,
    ),
    check('tenants_rules_check', isJsonObject(t.rules)),
    check(
      'tenants_deposit_cents_check',
      sql`${t.depositCents} IS NULL OR (${isInteger(t.depositCents)} AND ${t.depositCents} >= 0)`,
    ),
  ],
)

export const tenantsPublic = {
  id: tenants.id,
  groupId: tenants.groupId,
  name: tenants.name,
  contact: tenants.contact,
  rules: tenants.rules,
  notes: tenants.notes,
  depositCents: tenants.depositCents,
  createdAt: tenants.createdAt,
}

// overlap is blocked by the triggers in scripts/lease-triggers.sql;
// drizzle does not know about them, so db:reset adds them to the migration
export const leases = sqliteTable(
  'leases',
  {
    id: text().primaryKey(),
    tenantId: text()
      .notNull()
      .references(() => tenants.id, { onDelete: 'restrict' }),
    rentCents: integer().notNull(),
    dueDay: integer().notNull(),
    firstDay: text().notNull(),
    lastDay: text(),
    // the next lease, when this lease ends automatically the day before it; null when lastDay was set by hand or the lease is open-ended;
    // no FK so a delete can reopen this lease after the closer is gone
    closedByLeaseId: text(),
    createdAt: text().notNull().default(nowIso),
  },
  (t) => [
    index('leases_closed_by_lease_id_idx').on(t.closedByLeaseId),
    index('leases_tenant_id_first_day_idx').on(t.tenantId, t.firstDay),
    check(
      'leases_rent_cents_check',
      sql`${isInteger(t.rentCents)} AND ${t.rentCents} >= 0`,
    ),
    check(
      'leases_due_day_check',
      sql`${isInteger(t.dueDay)} AND ${t.dueDay} BETWEEN 1 AND 31`,
    ),
    check(
      'leases_first_day_check',
      sql`${isCalendarDate(t.firstDay)} AND ${t.firstDay} >= '2000-01-01'`,
    ),
    check(
      'leases_last_day_check',
      sql`${t.lastDay} IS NULL OR (${isCalendarDate(t.lastDay)} AND ${t.lastDay} >= ${t.firstDay})`,
    ),
    check(
      'leases_closed_by_lease_id_check',
      sql`${t.closedByLeaseId} IS NULL OR (${t.lastDay} IS NOT NULL AND ${t.closedByLeaseId} <> ${t.id})`,
    ),
  ],
)

export const leasesPublic = {
  id: leases.id,
  tenantId: leases.tenantId,
  rentCents: leases.rentCents,
  dueDay: leases.dueDay,
  firstDay: leases.firstDay,
  lastDay: leases.lastDay,
  closedByLeaseId: leases.closedByLeaseId,
  createdAt: leases.createdAt,
}

export const paymentMethods = [
  'zelle',
  'check',
  'cash',
  'bankTransfer',
  'other',
] as const

export type PaymentMethod = (typeof paymentMethods)[number]

// cancelled and bounced payments stay in the ledger but no longer count toward the balance
export const paymentStatuses = ['active', 'cancelled', 'bounced'] as const

export type PaymentStatus = (typeof paymentStatuses)[number]

export const payments = sqliteTable(
  'payments',
  {
    id: text().primaryKey(),
    tenantId: text()
      .notNull()
      .references(() => tenants.id, { onDelete: 'restrict' }),
    amountCents: integer().notNull(),
    paidOn: text().notNull(),
    method: text({ enum: paymentMethods }).notNull(),
    note: text(),
    status: text({ enum: paymentStatuses }).notNull().default('active'),
    createdAt: text().notNull().default(nowIso),
  },
  (t) => [
    index('payments_tenant_id_paid_on_idx').on(t.tenantId, t.paidOn),
    check(
      'payments_amount_cents_check',
      sql`${isInteger(t.amountCents)} AND ${t.amountCents} > 0`,
    ),
    check('payments_paid_on_check', isCalendarDate(t.paidOn)),
    // literals, since D1 rejects bound parameters in a CHECK
    check(
      'payments_method_check',
      sql`${t.method} IN (${sql.raw(paymentMethods.map((m) => `'${m}'`).join(', '))})`,
    ),
    check(
      'payments_status_check',
      sql`${t.status} IN (${sql.raw(paymentStatuses.map((s) => `'${s}'`).join(', '))})`,
    ),
  ],
)

export const paymentsPublic = {
  id: payments.id,
  tenantId: payments.tenantId,
  amountCents: payments.amountCents,
  paidOn: payments.paidOn,
  method: payments.method,
  note: payments.note,
  status: payments.status,
  createdAt: payments.createdAt,
}

export const chargeTypes = ['charge', 'lateFee'] as const

export type ChargeType = (typeof chargeTypes)[number]

export const charges = sqliteTable(
  'charges',
  {
    id: text().primaryKey(),
    tenantId: text()
      .notNull()
      .references(() => tenants.id, { onDelete: 'restrict' }),
    type: text({ enum: chargeTypes }).notNull(),
    amountCents: integer().notNull(),
    chargedOn: text().notNull(),
    // YYYY-MM, only on late fees
    forMonth: text(),
    note: text(),
    cancelled: integer({ mode: 'boolean' }).notNull().default(false),
    createdAt: text().notNull().default(nowIso),
  },
  (t) => [
    index('charges_tenant_id_charged_on_idx').on(t.tenantId, t.chargedOn),
    check(
      'charges_amount_cents_check',
      sql`${isInteger(t.amountCents)} AND ${t.amountCents} > 0`,
    ),
    check('charges_charged_on_check', isCalendarDate(t.chargedOn)),
    check(
      'charges_type_check',
      sql`${t.type} IN (${sql.raw(chargeTypes.map((c) => `'${c}'`).join(', '))})`,
    ),
    check(
      'charges_for_month_check',
      sql`CASE WHEN ${t.type} = 'lateFee' THEN ${t.forMonth} IS NOT NULL AND ${t.forMonth} GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]' AND date(${t.forMonth} || '-01') IS ${t.forMonth} || '-01' ELSE ${t.forMonth} IS NULL END`,
    ),
    check('charges_cancelled_check', sql`${t.cancelled} IN (0, 1)`),
  ],
)

export const chargesPublic = {
  id: charges.id,
  tenantId: charges.tenantId,
  type: charges.type,
  amountCents: charges.amountCents,
  chargedOn: charges.chargedOn,
  forMonth: charges.forMonth,
  note: charges.note,
  cancelled: charges.cancelled,
  createdAt: charges.createdAt,
}
