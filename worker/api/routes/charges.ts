import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import {
  createChargeSchema,
  forMonthMessage,
  listChargesSchema,
  selectChargeSchema,
  updateChargeSchema,
} from '../schemas/charges.ts'
import {
  charges,
  chargesPublic,
  nowIso,
  tenants,
  type ChargeType,
} from '../../db/schema.ts'
import { prefixedId } from '../../db/id.ts'
import { canAccessGroup, canAccessTenant } from '../../db/access.ts'
import { isCheckError } from '../../db/errors.ts'
import { notFound } from '../lib/errors.ts'
import { and, desc, eq, sql } from 'drizzle-orm'

const app = new Hono<AppEnv>()
  // list a tenant's charges, newest first
  .get('/', zValidator('query', listChargesSchema), async (c) => {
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
        .select(chargesPublic)
        .from(charges)
        .where(
          and(
            eq(charges.tenantId, tenantId),
            canAccessTenant(userId, charges.tenantId),
          ),
        )
        .orderBy(
          desc(charges.chargedOn),
          desc(charges.createdAt),
          desc(charges.id),
        ),
    ])

    if (!tenant) throw notFound('Tenant')
    return c.json(result)
  })
  // add a charge for a tenant in a group owned by user
  .post('/', zValidator('json', createChargeSchema), async (c) => {
    const { tenantId, type, amountCents, chargedOn, forMonth, note } =
      c.req.valid('json')
    const { db, userId } = c.var
    const [result] = await db
      .insert(charges)
      .select((qb) =>
        qb
          .select({
            id: sql<string>`${prefixedId('chg')()}`.as('id'),
            tenantId: tenants.id,
            type: sql<ChargeType>`${type}`.as('type'),
            amountCents: sql<number>`${amountCents}`.as('amountCents'),
            chargedOn: sql<string>`${chargedOn}`.as('chargedOn'),
            forMonth: sql<string | null>`${forMonth ?? null}`.as('forMonth'),
            note: sql<string | null>`${note ?? null}`.as('note'),
            cancelled: sql<boolean>`0`.as('cancelled'),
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
      .returning(chargesPublic)

    if (!result) throw notFound('Tenant')
    return c.json(result, 201)
  })
  // update charge by id
  .patch(
    '/:id',
    zValidator('param', selectChargeSchema),
    zValidator('json', updateChargeSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const updates = c.req.valid('json')
      const { db, userId } = c.var
      const [result] = await db
        .update(charges)
        .set(updates)
        .where(
          and(eq(charges.id, id), canAccessTenant(userId, charges.tenantId)),
        )
        .returning(chargesPublic)
        .catch((err) => {
          if (isCheckError(err, 'charges_for_month_check'))
            throw new HTTPException(400, { message: forMonthMessage })
          throw err
        })

      if (!result) throw notFound('Charge')
      return c.json(result)
    },
  )
  // delete charge by id
  .delete('/:id', zValidator('param', selectChargeSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, userId } = c.var
    const [result] = await db
      .delete(charges)
      .where(and(eq(charges.id, id), canAccessTenant(userId, charges.tenantId)))
      .returning({ deletedId: charges.id })

    if (!result) throw notFound('Charge')
    return c.body(null, 204)
  })

export default app
