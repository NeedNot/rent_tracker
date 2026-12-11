import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import {
  createPaymentSchema,
  listPaymentsSchema,
  selectPaymentSchema,
  updatePaymentSchema,
} from '../schemas/payments.ts'
import {
  groups,
  nowIso,
  payments,
  paymentsPublic,
  tenants,
} from '../../db/schema.ts'
import { prefixedId } from '../../db/id.ts'
import { HTTPException } from 'hono/http-exception'
import { and, desc, eq, sql } from 'drizzle-orm'

const ownedByUser = (userId: string) =>
  sql`EXISTS (SELECT 1 FROM ${tenants} JOIN ${groups} ON ${groups.id} = ${tenants.groupId} WHERE ${tenants.id} = ${payments.tenantId} AND ${groups.ownerId} = ${userId})`

const app = new Hono<AppEnv>()
  // list a tenant's payments, newest first
  .get('/', zValidator('query', listPaymentsSchema), async (c) => {
    const { tenantId } = c.req.valid('query')
    const { db, userId } = c.var
    const [[tenant], result] = await db.batch([
      db
        .select({ id: tenants.id })
        .from(tenants)
        .innerJoin(groups, eq(groups.id, tenants.groupId))
        .where(and(eq(tenants.id, tenantId), eq(groups.ownerId, userId))),
      db
        .select(paymentsPublic)
        .from(payments)
        .where(and(eq(payments.tenantId, tenantId), ownedByUser(userId)))
        .orderBy(
          desc(payments.paidOn),
          desc(payments.createdAt),
          desc(payments.id),
        ),
    ])

    if (!tenant)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })
    return c.json(result)
  })
  // record a payment for a tenant in a group owned by user
  .post('/', zValidator('json', createPaymentSchema), async (c) => {
    const { tenantId, amountCents, paidOn, note } = c.req.valid('json')
    const { db, userId } = c.var
    const [result] = await db
      .insert(payments)
      .select((qb) =>
        qb
          .select({
            id: sql<string>`${prefixedId('pay')()}`.as('id'),
            tenantId: tenants.id,
            amountCents: sql<number>`${amountCents}`.as('amountCents'),
            paidOn: sql<string>`${paidOn}`.as('paidOn'),
            note: sql<string | null>`${note ?? null}`.as('note'),
            createdAt: sql<string>`${nowIso}`.as('createdAt'),
          })
          .from(tenants)
          .innerJoin(groups, eq(groups.id, tenants.groupId))
          .where(and(eq(tenants.id, tenantId), eq(groups.ownerId, userId))),
      )
      .returning(paymentsPublic)

    if (!result)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })
    return c.json(result, 201)
  })
  // update payment by id
  .patch(
    '/:id',
    zValidator('param', selectPaymentSchema),
    zValidator('json', updatePaymentSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const updates = c.req.valid('json')
      const { db, userId } = c.var
      const [result] = await db
        .update(payments)
        .set(updates)
        .where(and(eq(payments.id, id), ownedByUser(userId)))
        .returning(paymentsPublic)

      if (!result)
        throw new HTTPException(404, {
          message: 'Payment with that id not found',
        })
      return c.json(result)
    },
  )
  // delete payment by id
  .delete('/:id', zValidator('param', selectPaymentSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, userId } = c.var
    const [result] = await db
      .delete(payments)
      .where(and(eq(payments.id, id), ownedByUser(userId)))
      .returning({ deletedId: payments.id })

    if (!result)
      throw new HTTPException(404, {
        message: 'Payment with that id not found',
      })
    return c.body(null, 204)
  })

export default app
