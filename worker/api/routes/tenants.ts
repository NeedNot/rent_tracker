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
import { and, asc, eq, gte, isNull, or, sql } from 'drizzle-orm'
import { isForeignKeyError } from '../../db/errors.ts'
import { canAccessGroup } from '../../db/access.ts'
import { notFound } from '../lib/errors.ts'

const app = new Hono<AppEnv>()
  // list a group's tenants
  .get('/', zValidator('query', listTenantsSchema), async (c) => {
    const { groupId } = c.req.valid('query')
    const { db, userId } = c.var
    const [[group], result] = await db.batch([
      db
        .select({ id: groups.id })
        .from(groups)
        .where(and(eq(groups.id, groupId), canAccessGroup(userId, groups.id))),
      db
        .select({
          id: tenants.id,
          name: tenants.name,
          contact: tenants.contact,
        })
        .from(tenants)
        .where(
          and(
            eq(tenants.groupId, groupId),
            canAccessGroup(userId, tenants.groupId),
          ),
        )
        .orderBy(asc(tenants.createdAt), asc(tenants.id)),
    ])

    if (!group) throw notFound('Group')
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
          .where(
            and(eq(groups.id, groupId), canAccessGroup(userId, groups.id)),
          ),
      )
      .returning(tenantsPublic)

    if (!result) throw notFound('Group')
    return c.json(result, 201)
  })
  // get tenant by id with today's date in the group's time zone, the lease covering it and the next one to start, if any
  .get('/:id', zValidator('param', selectTenantSchema), async (c) => {
    const { db, userId } = c.var
    const { id } = c.req.valid('param')
    // no time zone's date is before this, so one query fetches every lease
    // that could be current or upcoming and the group's zone picks among them
    const earliest = today('Etc/GMT+12')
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
          or(isNull(leases.lastDay), gte(leases.lastDay, earliest)),
        ),
      )
      .where(and(eq(tenants.id, id), canAccessGroup(userId, groups.id)))
      .orderBy(asc(leases.firstDay))

    const [row] = rows
    if (!row) throw notFound('Tenant')

    const date = today(row.settings.timeZone)
    const tenantLeases = rows.flatMap(({ lease }) => (lease ? [lease] : []))
    // the overlap triggers allow at most one lease per tenant to cover a day
    const currentLease =
      tenantLeases.find(
        (lease) =>
          lease.firstDay <= date &&
          (lease.lastDay === null || lease.lastDay >= date),
      ) ?? null
    const nextLease =
      tenantLeases.find((lease) => lease.firstDay > date) ?? null
    return c.json({ ...row.tenant, today: date, currentLease, nextLease })
  })
  // update tenant by id
  .patch(
    '/:id',
    zValidator('param', selectTenantSchema),
    zValidator('json', updateTenantSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const { contact, ...updates } = c.req.valid('json')
      const { db, userId } = c.var
      const [result] = await db
        .update(tenants)
        .set({
          ...updates,
          // json_patch drops the keys that are null; a contact with none left is stored as null
          contact:
            contact &&
            sql`nullif(json_patch(coalesce(${tenants.contact}, '{}'), ${JSON.stringify(contact)}), '{}')`,
        })
        .where(and(eq(tenants.id, id), canAccessGroup(userId, tenants.groupId)))
        .returning(tenantsPublic)

      if (!result) throw notFound('Tenant')
      return c.json(result)
    },
  )
  // delete tenant by id
  .delete('/:id', zValidator('param', selectTenantSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, userId } = c.var
    const [result] = await db
      .delete(tenants)
      .where(and(eq(tenants.id, id), canAccessGroup(userId, tenants.groupId)))
      .returning({ deletedId: tenants.id })
      .catch((err) => {
        if (isForeignKeyError(err))
          throw new HTTPException(409, {
            message: 'Tenant still has leases or payments',
          })
        throw err
      })

    if (!result) throw notFound('Tenant')
    return c.body(null, 204)
  })

export default app
