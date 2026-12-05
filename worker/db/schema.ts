import { sql } from 'drizzle-orm'
import {
  sqliteTable,
  text,
  integer,
  index,
  check,
  type SQLiteColumn,
} from 'drizzle-orm/sqlite-core'
import { prefixedId } from '../lib/id.ts'

export const groups = sqliteTable(
  'groups',
  {
    id: text().primaryKey().$defaultFn(prefixedId('grp')),
    ownerId: text().notNull(),
    name: text().notNull(),
    createdAt: text()
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
  },
  (t) => [index('groups_owner_id_idx').on(t.ownerId)],
)

export const groupsPublic = {
  id: groups.id,
  name: groups.name,
  createdAt: groups.createdAt,
}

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
    id: text().primaryKey().$defaultFn(prefixedId('ten')),
    groupId: text()
      .notNull()
      .references(() => groups.id, { onDelete: 'restrict' }),
    name: text().notNull(),
    contact: text({ mode: 'json' }).$type<TenantContact>(),
    rentCents: integer().notNull(),
    dueDay: integer().notNull(),
    depositCents: integer().notNull(),
    firstDay: text().notNull(),
    lastDay: text(),
    createdAt: text()
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
  },
  (t) => [
    index('tenants_group_id_idx').on(t.groupId),
    check('tenants_rent_cents_check', sql`${t.rentCents} >= 0`),
    check('tenants_deposit_cents_check', sql`${t.depositCents} >= 0`),
    check('tenants_due_day_check', sql`${t.dueDay} BETWEEN 1 AND 31`),
    check('tenants_first_day_check', isCalendarDate(t.firstDay)),
    check(
      'tenants_last_day_check',
      sql`${t.lastDay} IS NULL OR (${isCalendarDate(t.lastDay)} AND ${t.lastDay} >= ${t.firstDay})`,
    ),
  ],
)

export const tenantsPublic = {
  id: tenants.id,
  groupId: tenants.groupId,
  name: tenants.name,
  contact: tenants.contact,
  rentCents: tenants.rentCents,
  dueDay: tenants.dueDay,
  depositCents: tenants.depositCents,
  firstDay: tenants.firstDay,
  lastDay: tenants.lastDay,
  createdAt: tenants.createdAt,
}
