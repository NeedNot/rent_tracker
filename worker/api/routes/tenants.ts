import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import {
  createTenantSchema,
  selectTenantSchema,
  updateTenantSchema,
} from '../schemas/tenants.ts'
import {
  groups,
  leases,
  leasesPublic,
  nowIso,
  tenants,
  tenantsPublic,
  type TenantContact,
} from '../../db/schema.ts'
import { prefixedId } from '../../lib/id.ts'
import { HTTPException } from 'hono/http-exception'
import { and, eq, gte, isNull, lte, or, sql } from 'drizzle-orm'
import { isForeignKeyError } from '../lib/errors.ts'

const ownedByUser = (userId: string) =>
  sql`EXISTS (SELECT 1 FROM ${groups} WHERE ${groups.id} = ${tenants.groupId} AND ${groups.ownerId} = ${userId})`

const app = new Hono<AppEnv>()
  // create tenant in a group owned by user
  .post('/', zValidator('json', createTenantSchema), async (c) => {
    const { groupId, name, contact } = c.req.valid('json')
    const { db, userId } = c.var
    const [result] = await db
      .insert(tenants)
      .select((qb) =>
        qb
          .select({
            id: sql<string>`${prefixedId('ten')()}`.as('id'),
            groupId: groups.id,
            name: sql<string>`${name}`.as('name'),
            contact:
              sql<TenantContact | null>`${contact ? JSON.stringify(contact) : null}`.as(
                'contact',
              ),
            createdAt: sql<string>`${nowIso}`.as('createdAt'),
          })
          .from(groups)
          .where(and(eq(groups.id, groupId), eq(groups.ownerId, userId))),
      )
      .returning(tenantsPublic)

    if (!result)
      throw new HTTPException(404, { message: 'Group with that id not found' })
    return c.json(result, 201)
  })
  // get tenant by id with the lease covering today (UTC), if any
  .get('/:id', zValidator('param', selectTenantSchema), async (c) => {
    const { db, userId } = c.var
    const { id } = c.req.valid('param')
    const today = sql`date('now')`
    // the overlap triggers allow at most one lease per tenant to cover a day
    const [result] = await db
      .select({ ...tenantsPublic, currentLease: leasesPublic })
      .from(tenants)
      .leftJoin(
        leases,
        and(
          eq(leases.tenantId, tenants.id),
          lte(leases.firstDay, today),
          or(isNull(leases.lastDay), gte(leases.lastDay, today)),
        ),
      )
      .where(and(eq(tenants.id, id), ownedByUser(userId)))

    if (!result)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })
    return c.json(result)
  })
  // update tenant by id
  .patch(
    '/:id',
    zValidator('param', selectTenantSchema),
    zValidator('json', updateTenantSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const updates = c.req.valid('json')
      const { db, userId } = c.var
      const [result] = await db
        .update(tenants)
        .set(updates)
        .where(and(eq(tenants.id, id), ownedByUser(userId)))
        .returning(tenantsPublic)

      if (!result)
        throw new HTTPException(404, {
          message: 'Tenant with that id not found',
        })
      return c.json(result)
    },
  )
  // delete tenant by id
  .delete('/:id', zValidator('param', selectTenantSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, userId } = c.var
    const [result] = await db
      .delete(tenants)
      .where(and(eq(tenants.id, id), ownedByUser(userId)))
      .returning({ deletedId: tenants.id })
      .catch((err) => {
        if (isForeignKeyError(err))
          throw new HTTPException(409, {
            message: 'Tenant still has leases',
          })
        throw err
      })

    if (!result)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })
    return c.body(null, 204)
  })

export default app
