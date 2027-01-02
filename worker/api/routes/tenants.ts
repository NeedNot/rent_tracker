import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import {
  createTenantSchema,
  listTenantsSchema,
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
import { and, asc, eq, gte, isNull, or, sql } from 'drizzle-orm'
import { isForeignKeyError } from '../../db/errors.ts'
import {
  canAccessGroup,
  tenantAccess,
  type TenantEnv,
} from '../middleware/access.ts'
import { ConstraintError, notFound } from '../lib/errors.ts'

const tenant = new Hono<TenantEnv>()
  .basePath('/:tenantId')
  .use(tenantAccess)
  // get tenant by id with today's date in the group's time zone, the lease covering it and the next one to start, if any
  .get('/', async (c) => {
    const { db, group, tenant } = c.var
    const date = today(group.settings.timeZone)
    const tenantLeases = await db
      .select(leasesPublic)
      .from(leases)
      .where(
        and(
          eq(leases.tenantId, tenant.id),
          or(isNull(leases.lastDay), gte(leases.lastDay, date)),
        ),
      )
      .orderBy(asc(leases.firstDay))

    // the overlap triggers allow at most one lease per tenant to cover a day
    const currentLease =
      tenantLeases.find((lease) => lease.firstDay <= date) ?? null
    const nextLease =
      tenantLeases.find((lease) => lease.firstDay > date) ?? null
    return c.json({ ...tenant, today: date, currentLease, nextLease })
  })
  // update tenant by id
  .patch('/', zValidator('json', updateTenantSchema), async (c) => {
    const updates = c.req.valid('json')
    const { db, tenant } = c.var
    const [result] = await db
      .update(tenants)
      .set(updates)
      .where(eq(tenants.id, tenant.id))
      .returning(tenantsPublic)

    if (!result) throw notFound('Tenant')
    return c.json(result)
  })
  // delete tenant by id
  .delete('/', async (c) => {
    const { db, tenant } = c.var
    await db
      .delete(tenants)
      .where(eq(tenants.id, tenant.id))
      .catch((err) => {
        if (isForeignKeyError(err))
          throw new ConstraintError(
            409,
            'Tenant still has leases, payments or charges',
            err,
          )
        throw err
      })

    return c.body(null, 204)
  })

const app = new Hono<AppEnv>()
  // list a group's tenants
  .get('/', zValidator('query', listTenantsSchema), async (c) => {
    const { groupId } = c.req.valid('query')
    const { db, accountId } = c.var
    const [[group], result] = await db.batch([
      db
        .select({ id: groups.id })
        .from(groups)
        .where(
          and(eq(groups.id, groupId), canAccessGroup(accountId, groups.id)),
        ),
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
            canAccessGroup(accountId, tenants.groupId),
          ),
        )
        .orderBy(asc(tenants.createdAt), asc(tenants.id)),
    ])

    if (!group) throw notFound('Group')
    return c.json(result)
  })
  // create tenant in one of your groups
  .post('/', zValidator('json', createTenantSchema), async (c) => {
    const { groupId, name, contact, rules, notes, depositCents } =
      c.req.valid('json')
    const { db, accountId } = c.var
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
            and(eq(groups.id, groupId), canAccessGroup(accountId, groups.id)),
          ),
      )
      .returning(tenantsPublic)

    if (!result) throw notFound('Group')
    return c.json(result, 201)
  })
  .route('/', tenant)

export default app
