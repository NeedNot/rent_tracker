import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import {
  createTenantSchema,
  listTenantsSchema,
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
  type TenantRules,
} from '../../db/schema.ts'
import { prefixedId } from '../../db/id.ts'
import { today } from '../../utils/today.ts'
import { HTTPException } from 'hono/http-exception'
import { and, asc, eq, gte, isNull, lte, or, sql } from 'drizzle-orm'
import { isForeignKeyError } from '../../db/errors.ts'

const ownedByUser = (userId: string) =>
  sql`EXISTS (SELECT 1 FROM ${groups} WHERE ${groups.id} = ${tenants.groupId} AND ${groups.ownerId} = ${userId})`

const app = new Hono<AppEnv>()
  // list a group's tenants
  .get('/', zValidator('query', listTenantsSchema), async (c) => {
    const { groupId } = c.req.valid('query')
    const { db, userId } = c.var
    const [[group], result] = await db.batch([
      db
        .select({ id: groups.id })
        .from(groups)
        .where(and(eq(groups.id, groupId), eq(groups.ownerId, userId))),
      db
        .select({
          id: tenants.id,
          name: tenants.name,
          contact: tenants.contact,
        })
        .from(tenants)
        .where(and(eq(tenants.groupId, groupId), ownedByUser(userId)))
        .orderBy(asc(tenants.createdAt), asc(tenants.id)),
    ])

    if (!group)
      throw new HTTPException(404, { message: 'Group with that id not found' })
    return c.json(result)
  })
  // create tenant in a group owned by user
  .post('/', zValidator('json', createTenantSchema), async (c) => {
    const { groupId, name, contact, rules, notes, depositCents } =
      c.req.valid('json')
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
            rules:
              sql<TenantRules>`coalesce(${rules ? JSON.stringify(rules) : null}, ${groups.defaultRules})`.as(
                'rules',
              ),
            notes: sql<string | null>`${notes || null}`.as('notes'),
            depositCents: sql<number | null>`${depositCents ?? null}`.as(
              'depositCents',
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
  // get tenant by id with the lease covering today in the group's time zone, if any
  .get('/:id', zValidator('param', selectTenantSchema), async (c) => {
    const { db, userId } = c.var
    const { id } = c.req.valid('param')
    // every time zone's date is between these, so one query fetches the few
    // leases that could be current and the group's zone picks among them
    const earliest = today('Etc/GMT+12')
    const latest = today('Etc/GMT-14')
    const rows = await db
      .select({
        tenant: tenantsPublic,
        settings: groups.settings,
        lease: leasesPublic,
      })
      .from(tenants)
      .innerJoin(groups, eq(groups.id, tenants.groupId))
      .leftJoin(
        leases,
        and(
          eq(leases.tenantId, tenants.id),
          lte(leases.firstDay, latest),
          or(isNull(leases.lastDay), gte(leases.lastDay, earliest)),
        ),
      )
      .where(and(eq(tenants.id, id), eq(groups.ownerId, userId)))

    const [row] = rows
    if (!row)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })

    const date = today(row.settings.timeZone)
    // the overlap triggers allow at most one lease per tenant to cover a day
    const currentLease =
      rows.find(
        ({ lease }) =>
          lease &&
          lease.firstDay <= date &&
          (lease.lastDay === null || lease.lastDay >= date),
      )?.lease ?? null
    return c.json({ ...row.tenant, currentLease })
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
