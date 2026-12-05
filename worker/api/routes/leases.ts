import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import { createLeaseSchema } from '../schemas/leases.ts'
import {
  groups,
  leases,
  leasesPublic,
  nowIso,
  tenants,
} from '../../db/schema.ts'
import { prefixedId } from '../../lib/id.ts'
import { HTTPException } from 'hono/http-exception'
import { and, eq, sql } from 'drizzle-orm'
import { isLeaseOverlapError } from '../lib/errors.ts'

const app = new Hono<AppEnv>()
  // create lease for a tenant in a group owned by user
  .post('/', zValidator('json', createLeaseSchema), async (c) => {
    const { tenantId, rentCents, dueDay, depositCents, firstDay, lastDay } =
      c.req.valid('json')
    const { db, userId } = c.var
    const [result] = await db
      .insert(leases)
      .select((qb) =>
        qb
          .select({
            id: sql<string>`${prefixedId('lse')()}`.as('id'),
            tenantId: tenants.id,
            rentCents: sql<number>`${rentCents}`.as('rentCents'),
            dueDay: sql<number>`${dueDay}`.as('dueDay'),
            depositCents: sql<number>`${depositCents}`.as('depositCents'),
            firstDay: sql<string>`${firstDay}`.as('firstDay'),
            lastDay: sql<string | null>`${lastDay ?? null}`.as('lastDay'),
            createdAt: sql<string>`${nowIso}`.as('createdAt'),
          })
          .from(tenants)
          .innerJoin(groups, eq(groups.id, tenants.groupId))
          .where(and(eq(tenants.id, tenantId), eq(groups.ownerId, userId))),
      )
      .returning(leasesPublic)
      .catch((err) => {
        if (isLeaseOverlapError(err))
          throw new HTTPException(409, {
            message: 'Lease overlaps an existing lease for this tenant',
          })
        throw err
      })

    if (!result)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })
    return c.json(result, 201)
  })

export default app
