import { Hono, type MiddlewareHandler } from 'hono'
import groups from './routes/groups.ts'
import tenants from './routes/tenants.ts'
import leases from './routes/leases.ts'
import payments from './routes/payments.ts'
import charges from './routes/charges.ts'
import ledger from './routes/ledger.ts'
import type { AppEnv } from './type.ts'
import { onError, type ApiError } from './lib/errors.ts'
import { limitBody } from './middleware/body-limit.ts'
import { auth } from './middleware/auth.ts'
import { db } from './middleware/db.ts'

// tests pass their own auth to act as different users
export const createApp = (auth: MiddlewareHandler<AppEnv>) =>
  new Hono<AppEnv>()
    .basePath('/api')
    .use(limitBody)
    .use(db)
    .use(auth)
    .route('/groups', groups)
    .route('/tenants', tenants)
    .route('/leases', leases)
    .route('/payments', payments)
    .route('/charges', charges)
    .route('/ledger', ledger)
    .notFound((c) => c.json<ApiError>({ error: { message: 'Not found' } }, 404))
    .onError(onError)

const app = createApp(auth)

export default app
export type AppType = typeof app
