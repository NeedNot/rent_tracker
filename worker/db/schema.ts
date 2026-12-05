import { sql } from 'drizzle-orm'
import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core'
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
    firstDayAt: text().notNull(),
    lastDayAt: text(),
    createdAt: text()
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
  },
  (t) => [index('tenants_group_id_idx').on(t.groupId)],
)

export const tenantsPublic = {
  id: tenants.id,
  groupId: tenants.groupId,
  name: tenants.name,
  contact: tenants.contact,
  rentCents: tenants.rentCents,
  dueDay: tenants.dueDay,
  depositCents: tenants.depositCents,
  firstDayAt: tenants.firstDayAt,
  lastDayAt: tenants.lastDayAt,
  createdAt: tenants.createdAt,
}
