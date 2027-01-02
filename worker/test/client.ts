import { createMiddleware } from 'hono/factory'
import { testClient } from 'hono/testing'
import { getPlatformProxy } from 'wrangler'
import { afterAll, beforeEach } from 'vitest'
import app, { createApp } from '../api/index.ts'
import type { AppEnv } from '../api/type.ts'
import { devAccounts } from '../../shared/dev-accounts.ts'

const migrations = import.meta.glob<string>('../../migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const statements = Object.keys(migrations)
  .sort()
  .flatMap((file) => migrations[file]!.split('--> statement-breakpoint'))
  .map((statement) => statement.trim())
  .filter(Boolean)

export async function setupApi() {
  const proxy = await getPlatformProxy<Env>({
    persist: false,
    remoteBindings: false,
  })
  const d1 = proxy.env.db

  for (const statement of statements) await d1.prepare(statement).run()

  beforeEach(async () => {
    await d1.batch([
      d1.prepare('DELETE FROM payments'),
      d1.prepare('DELETE FROM charges'),
      d1.prepare('DELETE FROM leases'),
      d1.prepare('DELETE FROM tenants'),
      d1.prepare('DELETE FROM members'),
      d1.prepare('DELETE FROM groups'),
      d1.prepare('DELETE FROM accounts'),
      ...devAccounts.map(({ id, name, email }) =>
        d1
          .prepare('INSERT INTO accounts (id, name, email) VALUES (?, ?, ?)')
          .bind(id, name, email),
      ),
    ])
  })
  afterAll(() => proxy.dispose())

  const apiAs = (accountId: string) => {
    const auth = createMiddleware<AppEnv>(async (c, next) => {
      c.set('accountId', accountId)
      await next()
    })
    return testClient(createApp(auth), proxy.env).api
  }

  return { api: testClient(app, proxy.env).api, apiAs, d1 }
}
