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
  nowIso,
  payments,
  paymentsPublic,
  tenants,
  type PaymentMethod,
  type PaymentStatus,
} from '../../db/schema.ts'
import { prefixedId } from '../../db/id.ts'
import { canAccessGroup, canAccessTenant } from '../middleware/access.ts'
import { notFound } from '../lib/errors.ts'
import { and, desc, eq, sql } from 'drizzle-orm'

const app = new Hono<AppEnv>()
  // list a tenant's payments, newest first
  .get('/', zValidator('query', listPaymentsSchema), async (c) => {
    const { tenantId } = c.req.valid('query')
    const { db, accountId } = c.var
    const [[tenant], result] = await db.batch([
      db
        .select({ id: tenants.id })
        .from(tenants)
        .where(
          and(
            eq(tenants.id, tenantId),
            canAccessGroup(accountId, tenants.groupId),
          ),
        ),
      db
        .select(paymentsPublic)
        .from(payments)
        .where(
          and(
            eq(payments.tenantId, tenantId),
            canAccessTenant(accountId, payments.tenantId),
          ),
        )
        .orderBy(
          desc(payments.paidOn),
          desc(payments.createdAt),
          desc(payments.id),
        ),
    ])

    if (!tenant) throw notFound('Tenant')
    return c.json(result)
  })
  // record a payment for a tenant in one of your groups
  .post('/', zValidator('json', createPaymentSchema), async (c) => {
    const { tenantId, amountCents, paidOn, method, note } = c.req.valid('json')
    const { db, accountId } = c.var
    const [result] = await db
      .insert(payments)
      .select((qb) =>
        qb
          .select({
            id: sql<string>`${prefixedId('pay')()}`.as('id'),
            tenantId: tenants.id,
            amountCents: sql<number>`${amountCents}`.as('amountCents'),
            paidOn: sql<string>`${paidOn}`.as('paidOn'),
            method: sql<PaymentMethod>`${method}`.as('method'),
            note: sql<string | null>`${note ?? null}`.as('note'),
            status: sql<PaymentStatus>`'active'`.as('status'),
            createdAt: sql<string>`${nowIso}`.as('createdAt'),
          })
          .from(tenants)
          .where(
            and(
              eq(tenants.id, tenantId),
              canAccessGroup(accountId, tenants.groupId),
            ),
          ),
      )
      .returning(paymentsPublic)

    if (!result) throw notFound('Tenant')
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
      const { db, accountId } = c.var
      const [result] = await db
        .update(payments)
        .set(updates)
        .where(
          and(
            eq(payments.id, id),
            canAccessTenant(accountId, payments.tenantId),
          ),
        )
        .returning(paymentsPublic)

      if (!result) throw notFound('Payment')
      return c.json(result)
    },
  )
  // delete payment by id
  .delete('/:id', zValidator('param', selectPaymentSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, accountId } = c.var
    const [result] = await db
      .delete(payments)
      .where(
        and(eq(payments.id, id), canAccessTenant(accountId, payments.tenantId)),
      )
      .returning({ deletedId: payments.id })

    if (!result) throw notFound('Payment')
    return c.body(null, 204)
  })

export default app
