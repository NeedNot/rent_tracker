import { sql } from 'drizzle-orm'
import { sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { nanoid } from 'nanoid'

export const groups = sqliteTable('groups', {
  id: text()
    .primaryKey()
    .$defaultFn(() => nanoid(12)),
  ownerId: text().notNull(),
  name: text().notNull(),
  createdAt: text()
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
})
