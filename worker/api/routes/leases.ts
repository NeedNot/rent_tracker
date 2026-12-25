import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import {
  createLeaseSchema,
  listLeasesSchema,
  selectLeaseSchema,
  updateLeaseSchema,
} from '../schemas/leases.ts'
import { leases, leasesPublic, nowIso, tenants } from '../../db/schema.ts'
import { prefixedId } from '../../db/id.ts'
import { HTTPException } from 'hono/http-exception'
import { canAccessGroup, canAccessTenant } from '../../db/access.ts'
import { notFound } from '../lib/errors.ts'
import {
  and,
  desc,
  eq,
  gt,
  gte,
  isNotNull,
  isNull,
  lt,
  or,
  sql,
} from 'drizzle-orm'
import { alias, QueryBuilder } from 'drizzle-orm/sqlite-core'
import { isCheckError, isLeaseOverlapError } from '../../db/errors.ts'

const overlapMessage = 'Lease overlaps an existing lease for this tenant'

const qb = new QueryBuilder()
const next = alias(leases, 'next')
const later = and(
  eq(next.tenantId, leases.tenantId),
  gt(next.firstDay, leases.firstDay),
)
// ends the updated lease the day before the tenant's next lease, or reopens it when none follows
const endBeforeNextLease = {
  lastDay: sql`(${qb
    .select({ day: sql`date(MIN(${next.firstDay}), '-1 day')` })
    .from(next)
    .where(later)})`,
  closedByLeaseId: sql`(${qb
    .select({ id: next.id })
    .from(next)
    .where(later)
    .orderBy(next.firstDay)
    .limit(1)})`,
}

const app = new Hono<AppEnv>()
  // list a tenant's leases, newest first
  .get('/', zValidator('query', listLeasesSchema), async (c) => {
    const { tenantId } = c.req.valid('query')
    const { db, userId } = c.var
    const [[tenant], result] = await db.batch([
      db
        .select({ id: tenants.id })
        .from(tenants)
        .where(
          and(
            eq(tenants.id, tenantId),
            canAccessGroup(userId, tenants.groupId),
          ),
        ),
      db
        .select(leasesPublic)
        .from(leases)
        .where(
          and(
            eq(leases.tenantId, tenantId),
            canAccessTenant(userId, leases.tenantId),
          ),
        )
        .orderBy(desc(leases.firstDay)),
    ])

    if (!tenant) throw notFound('Tenant')
    return c.json(result)
  })
  // create lease for a tenant in a group owned by user, closing the open-ended or automatically ended lease it starts in the day before
  .post('/', zValidator('json', createLeaseSchema), async (c) => {
    const { tenantId, rentCents, dueDay, firstDay, lastDay } =
      c.req.valid('json')
    const { db, userId } = c.var
    const id = prefixedId('lse')()
    // leases never overlap, so at most one matches; a manual lastDay is kept and fails as an overlap
    const closeCurrent = db
      .update(leases)
      .set({
        lastDay: sql`date(${firstDay}, '-1 day')`,
        closedByLeaseId: id,
      })
      .where(
        and(
          eq(leases.tenantId, tenantId),
          canAccessTenant(userId, leases.tenantId),
          lt(leases.firstDay, firstDay),
          or(
            isNull(leases.lastDay),
            and(
              isNotNull(leases.closedByLeaseId),
              gte(leases.lastDay, firstDay),
            ),
          ),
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
          .where(
            and(
              eq(tenants.id, tenantId),
              canAccessGroup(userId, tenants.groupId),
            ),
          ),
      )
      .returning(leasesPublic)
    // batch runs as one transaction, so a failed insert also undoes the close
    const [, [result]] = await db
      .batch([closeCurrent, insertLease])
      .catch((err) => {
        if (isLeaseOverlapError(err))
          throw new HTTPException(409, {
            message: overlapMessage,
          })
        throw err
      })

    if (!result) throw notFound('Tenant')
    return c.json(result, 201)
  })
  // update a lease's dates; a new lastDay replaces an automatic close, and a lease it closed keeps ending the day before whichever lease now follows
  .patch(
    '/:id',
    zValidator('param', selectLeaseSchema),
    zValidator('json', updateLeaseSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const updates = c.req.valid('json')
      const { db, userId } = c.var
      const updateLease = db
        .update(leases)
        .set({
          ...updates,
          // resending the same lastDay keeps the automatic close
          ...(updates.lastDay !== undefined && {
            closedByLeaseId: sql`CASE WHEN ${leases.lastDay} IS ${updates.lastDay} THEN ${leases.closedByLeaseId} END`,
          }),
        })
        .where(and(eq(leases.id, id), canAccessTenant(userId, leases.tenantId)))
        .returning(leasesPublic)
      const closedByThis = and(
        eq(leases.closedByLeaseId, id),
        canAccessTenant(userId, leases.tenantId),
      )
      const previousLastDay =
        updates.firstDay && sql<string>`date(${updates.firstDay}, '-1 day')`
      // the closed lease shrinks before and grows after the move so the overlap triggers never see the two meet;
      // it never shrinks past its own firstDay, so moving onto that start fails as an overlap
      const update = previousLastDay
        ? db
            .batch([
              db
                .update(leases)
                .set({
                  lastDay: sql`MAX(${leases.firstDay}, MIN(${leases.lastDay}, ${previousLastDay}))`,
                })
                .where(closedByThis),
              updateLease,
              db.update(leases).set(endBeforeNextLease).where(closedByThis),
            ])
            .then(([, updated]) => updated)
        : updateLease
      const [result] = await update.catch((err) => {
        if (isLeaseOverlapError(err))
          throw new HTTPException(409, { message: overlapMessage })
        if (isCheckError(err))
          throw new HTTPException(400, {
            message: 'lastDay must be on or after firstDay',
          })
        throw err
      })

      if (!result) throw notFound('Lease')
      return c.json(result)
    },
  )
  // delete a lease; a lease it closed now runs until the day before the next remaining lease, or stays open-ended
  .delete('/:id', zValidator('param', selectLeaseSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, userId } = c.var
    // closedByLeaseId has no FK, so this guard keeps the follow-up update off leases whose closer was not deleted
    const closedByDeleted = and(
      eq(leases.closedByLeaseId, id),
      sql`NOT EXISTS (SELECT 1 FROM ${leases} AS closer WHERE closer.id = ${id})`,
      canAccessTenant(userId, leases.tenantId),
    )
    const [[result]] = await db.batch([
      db
        .delete(leases)
        .where(and(eq(leases.id, id), canAccessTenant(userId, leases.tenantId)))
        .returning({ deletedId: leases.id }),
      db.update(leases).set(endBeforeNextLease).where(closedByDeleted),
    ])

    if (!result) throw notFound('Lease')
    return c.body(null, 204)
  })

export default app
