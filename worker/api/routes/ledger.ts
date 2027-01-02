import { Temporal } from 'temporal-polyfill'
import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import { notFound } from '../lib/errors.ts'
import { selectLedgerSchema } from '../schemas/ledger.ts'
import {
  charges,
  chargesPublic,
  groups,
  leases,
  leasesPublic,
  payments,
  paymentsPublic,
  tenants,
} from '../../db/schema.ts'
import { canAccessGroup, canAccessTenant } from '../middleware/access.ts'
import { and, eq } from 'drizzle-orm'
import { computeLedger } from '../../utils/ledger.ts'
import { today } from '../../utils/today.ts'

const app = new Hono<AppEnv>().get(
  '/',
  zValidator('query', selectLedgerSchema),
  async (c) => {
    const { tenantId } = c.req.valid('query')
    const { db, accountId } = c.var

    const [[tenant], leaseRows, paymentRows, chargeRows] = await db.batch([
      db
        .select({ rules: tenants.rules, settings: groups.settings })
        .from(tenants)
        .innerJoin(groups, eq(groups.id, tenants.groupId))
        .where(
          and(eq(tenants.id, tenantId), canAccessGroup(accountId, groups.id)),
        ),
      db
        .select(leasesPublic)
        .from(leases)
        .where(
          and(
            eq(leases.tenantId, tenantId),
            canAccessTenant(accountId, tenantId),
          ),
        ),
      db
        .select(paymentsPublic)
        .from(payments)
        .where(
          and(
            eq(payments.tenantId, tenantId),
            canAccessTenant(accountId, tenantId),
          ),
        ),
      db
        .select(chargesPublic)
        .from(charges)
        .where(
          and(
            eq(charges.tenantId, tenantId),
            canAccessTenant(accountId, tenantId),
          ),
        ),
    ])

    if (!tenant) throw notFound('Tenant')
    const date = today(tenant.settings.timeZone)
    return c.json({
      today: date,
      ...computeLedger({
        today: Temporal.PlainDate.from(date),
        leases: leaseRows,
        payments: paymentRows,
        charges: chargeRows,
        rules: tenant.rules,
      }),
    })
  },
)

export default app
