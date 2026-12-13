import { and, eq, exists, sql } from 'drizzle-orm'
import { alias, QueryBuilder, type SQLiteColumn } from 'drizzle-orm/sqlite-core'
import { groups, tenants } from './schema.ts'

// aliased so the subqueries never resolve to the outer query's groups or tenants
const accessGroup = alias(groups, 'access_group')
const accessTenant = alias(tenants, 'access_tenant')
const qb = new QueryBuilder()

// access is decided per group so group members can replace ownerId here alone
export const canAccessGroup = (
  userId: string,
  groupId: SQLiteColumn | string,
) =>
  exists(
    qb
      .select({ one: sql`1` })
      .from(accessGroup)
      .where(and(eq(accessGroup.id, groupId), eq(accessGroup.ownerId, userId))),
  )

export const canAccessTenant = (
  userId: string,
  tenantId: SQLiteColumn | string,
) =>
  exists(
    qb
      .select({ one: sql`1` })
      .from(accessTenant)
      .where(
        and(
          eq(accessTenant.id, tenantId),
          canAccessGroup(userId, accessTenant.groupId),
        ),
      ),
  )
