import { Temporal } from 'temporal-polyfill'
import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '@hono/zod-validator'
import { selectLedgerSchema } from '../schemas/ledger.ts'
import {
  groups,
  leases,
  leasesPublic,
  payments,
  paymentsPublic,
  tenants,
} from '../../db/schema.ts'
import { and, eq, sql } from 'drizzle-orm'
import { computeLedger } from '../../utils/ledger.ts'

const ownsTenant = (tenantId: string, userId: string) =>
  sql`EXISTS (SELECT 1 FROM ${tenants} JOIN ${groups} ON ${groups.id} = ${tenants.groupId} WHERE ${tenants.id} = ${tenantId} AND ${groups.ownerId} = ${userId})`

const app = new Hono<AppEnv>().get(
  '/',
  zValidator('query', selectLedgerSchema),
  async (c) => {
    const { tenantId } = c.req.valid('query')
    const { db, userId } = c.var

    const [[tenant], leaseRows, paymentRows] = await db.batch([
      db
        .select({ rules: tenants.rules, settings: groups.settings })
        .from(tenants)
        .innerJoin(groups, eq(groups.id, tenants.groupId))
        .where(and(eq(tenants.id, tenantId), eq(groups.ownerId, userId))),
      db
        .select(leasesPublic)
        .from(leases)
        .where(
          and(eq(leases.tenantId, tenantId), ownsTenant(tenantId, userId)),
        ),
      db
        .select(paymentsPublic)
        .from(payments)
        .where(
          and(eq(payments.tenantId, tenantId), ownsTenant(tenantId, userId)),
        ),
    ])

    const ledgerResult = computeLedger({
      today: Temporal.Now.plainDateISO(tenant.settings.timeZone),
      leases: leaseRows,
      payments: paymentRows,
      rules: tenant.rules,
    })

    return c.json(ledgerResult)
  },
)

export default app
