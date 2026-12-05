import { createMiddleware } from 'hono/factory'
import type { AppEnv } from '../type.ts'

const DEV_USER_ID = 'DEV'

export const auth = createMiddleware<AppEnv>(async (c, next) => {
  c.set('userId', DEV_USER_ID)
  await next()
})
