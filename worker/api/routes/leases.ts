import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import {
  createLeaseSchema,
  listLeasesSchema,
  selectLeaseSchema,
  updateLeaseSchema,
} from '../schemas/leases.ts'
import {
  groups,
  leases,
  leasesPublic,
  nowIso,
  tenants,
} from '../../db/schema.ts'
import { prefixedId } from '../../db/id.ts'
import { HTTPException } from 'hono/http-exception'
import { and, desc, eq, isNull, lt, ne, notExists, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/sqlite-core'
import { isCheckError, isLeaseOverlapError } from '../../db/errors.ts'

const ownedByUser = (userId: string) =>
  sql`EXISTS (SELECT 1 FROM ${tenants} JOIN ${groups} ON ${groups.id} = ${tenants.groupId} WHERE ${tenants.id} = ${leases.tenantId} AND ${groups.ownerId} = ${userId})`

const overlapMessage = 'Lease overlaps an existing lease for this tenant'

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
    const id = prefixedId('lse')()
    // the overlap triggers allow at most one open-ended lease per tenant, and it is always the newest
    const closeNewest = db
      .update(leases)
      .set({
        lastDay: sql`date(${firstDay}, '-1 day')`,
        closedByLeaseId: id,
      })
      .where(
        and(
          eq(leases.tenantId, tenantId),
          ownedByUser(userId),
          lt(leases.firstDay, firstDay),
          isNull(leases.lastDay),
        ),
      )
    // without a lastDay (missing or null) the lease runs until the day before the tenant's next lease, or stays open-ended
    const untilNextLease = lastDay == null
    const insertLease = db
      .insert(leases)
      .select((qb) =>
        qb
          .select({
            id: sql<string>`${id}`.as('id'),
            tenantId: tenants.id,
            rentCents: sql<number>`${rentCents}`.as('rentCents'),
            dueDay: sql<number>`${dueDay}`.as('dueDay'),
            depositCents: sql<number>`${depositCents}`.as('depositCents'),
            firstDay: sql<string>`${firstDay}`.as('firstDay'),
            lastDay: (untilNextLease
              ? sql<
                  string | null
                >`(SELECT date(MIN(${leases.firstDay}), '-1 day') FROM ${leases} WHERE ${leases.tenantId} = ${tenantId} AND ${leases.firstDay} > ${firstDay})`
              : sql<string | null>`${lastDay}`
            ).as('lastDay'),
            closedByLeaseId: (untilNextLease
              ? sql<
                  string | null
                >`(SELECT ${leases.id} FROM ${leases} WHERE ${leases.tenantId} = ${tenantId} AND ${leases.firstDay} > ${firstDay} ORDER BY ${leases.firstDay} LIMIT 1)`
              : sql<string | null>`NULL`
            ).as('closedByLeaseId'),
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
            message: overlapMessage,
          })
        throw err
      })

    if (!result)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })
    return c.json(result, 201)
  })
  // update a lease's dates; a manual lastDay replaces an automatic close
  .patch(
    '/:id',
    zValidator('param', selectLeaseSchema),
    zValidator('json', updateLeaseSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const updates = c.req.valid('json')
      const { db, userId } = c.var
      const [result] = await db
        .update(leases)
        .set({
          ...updates,
          ...(updates.lastDay !== undefined && { closedByLeaseId: null }),
        })
        .where(and(eq(leases.id, id), ownedByUser(userId)))
        .returning(leasesPublic)
        .catch((err) => {
          if (isLeaseOverlapError(err))
            throw new HTTPException(409, { message: overlapMessage })
          if (isCheckError(err))
            throw new HTTPException(400, {
              message: 'lastDay must be on or after firstDay',
            })
          throw err
        })

      if (!result)
        throw new HTTPException(404, {
          message: 'Lease with that id not found',
        })
      return c.json(result)
    },
  )
  // delete a lease, reopening the lease its creation closed unless that would overlap a later lease
  .delete('/:id', zValidator('param', selectLeaseSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, userId } = c.var
    // closedByLeaseId has no FK, so this guard keeps the follow-up updates off leases whose closer was not deleted
    const closedByDeleted = and(
      eq(leases.closedByLeaseId, id),
      sql`NOT EXISTS (SELECT 1 FROM ${leases} AS closer WHERE closer.id = ${id})`,
    )
    const other = alias(leases, 'other')
    const [[result]] = await db.batch([
      db
        .delete(leases)
        .where(and(eq(leases.id, id), ownedByUser(userId)))
        .returning({ deletedId: leases.id }),
      db
        .update(leases)
        .set({ lastDay: null, closedByLeaseId: null })
        .where(
          and(
            closedByDeleted,
            notExists(
              db
                .select({ id: other.id })
                .from(other)
                .where(
                  and(
                    eq(other.tenantId, leases.tenantId),
                    ne(other.id, leases.id),
                    sql`COALESCE(${other.lastDay}, '9999-12-31') >= ${leases.firstDay}`,
                  ),
                ),
            ),
          ),
        ),
      db.update(leases).set({ closedByLeaseId: null }).where(closedByDeleted),
    ])

    if (!result)
      throw new HTTPException(404, { message: 'Lease with that id not found' })
    return c.body(null, 204)
  })

export default app
