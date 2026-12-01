import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../type.ts'
import { createDb } from '../../db/index.ts'

export const db = createMiddleware<AppEnv>(async (c, next) => {
  c.set('db', createDb(c.env.db))
  await next()
})
