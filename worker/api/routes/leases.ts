import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import { createLeaseSchema, listLeasesSchema } from '../schemas/leases.ts'
import {
  groups,
  leases,
  leasesPublic,
  nowIso,
  tenants,
} from '../../db/schema.ts'
import { prefixedId } from '../../lib/id.ts'
import { HTTPException } from 'hono/http-exception'
import { and, desc, eq, isNull, lt, sql } from 'drizzle-orm'
import { isLeaseOverlapError } from '../lib/errors.ts'

const ownedByUser = (userId: string) =>
  sql`EXISTS (SELECT 1 FROM ${tenants} JOIN ${groups} ON ${groups.id} = ${tenants.groupId} WHERE ${tenants.id} = ${leases.tenantId} AND ${groups.ownerId} = ${userId})`

const app = new Hono<AppEnv>()
  // list a tenant's leases, newest first
  .get('/', zValidator('query', listLeasesSchema), async (c) => {
    const { tenantId } = c.req.valid('query')
    const { db, userId } = c.var
    const [[tenant], result] = await db.batch([
      db
        .select({ id: tenants.id })
        .from(tenants)
        .innerJoin(groups, eq(groups.id, tenants.groupId))
        .where(and(eq(tenants.id, tenantId), eq(groups.ownerId, userId))),
      db
        .select(leasesPublic)
        .from(leases)
        .where(and(eq(leases.tenantId, tenantId), ownedByUser(userId)))
        .orderBy(desc(leases.firstDay)),
    ])

    if (!tenant)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })
    return c.json(result)
  })
  // create lease for a tenant in a group owned by user, closing the tenant's open-ended newest lease the day before
  .post('/', zValidator('json', createLeaseSchema), async (c) => {
    const { tenantId, rentCents, dueDay, depositCents, firstDay, lastDay } =
      c.req.valid('json')
    const { db, userId } = c.var
    // the overlap triggers allow at most one open-ended lease per tenant, and it is always the newest
    const closeNewest = db
      .update(leases)
      .set({ lastDay: sql`date(${firstDay}, '-1 day')` })
      .where(
        and(
          eq(leases.tenantId, tenantId),
          ownedByUser(userId),
          lt(leases.firstDay, firstDay),
          isNull(leases.lastDay),
        ),
      )
    // without a lastDay the lease runs until the day before the tenant's next lease, or stays open-ended
    const insertLease = db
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
            lastDay: (lastDay === undefined
              ? sql<
                  string | null
                >`(SELECT date(MIN(${leases.firstDay}), '-1 day') FROM ${leases} WHERE ${leases.tenantId} = ${tenantId} AND ${leases.firstDay} > ${firstDay})`
              : sql<string | null>`${lastDay}`
            ).as('lastDay'),
            createdAt: sql<string>`${nowIso}`.as('createdAt'),
          })
          .from(tenants)
          .innerJoin(groups, eq(groups.id, tenants.groupId))
          .where(and(eq(tenants.id, tenantId), eq(groups.ownerId, userId))),
      )
      .returning(leasesPublic)
    // batch runs as one transaction, so a failed insert also undoes the close
    const [, [result]] = await db
      .batch([closeNewest, insertLease])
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
