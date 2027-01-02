import { getCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import { accountCookie, sam } from '../../../shared/dev-accounts.ts'
import type { AppEnv } from '../type.ts'

// the one place that decides who you are: whoever was picked on /dev, or Sam
export const auth = createMiddleware<AppEnv>(async (c, next) => {
  c.set('accountId', getCookie(c, accountCookie) ?? sam.id)
  await next()
})
