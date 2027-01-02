import { and, eq, isNull, sql } from 'drizzle-orm'
import { QueryBuilder, type SQLiteColumn } from 'drizzle-orm/sqlite-core'
import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import {
  groups,
  groupsPublic,
  members,
  tenants,
  tenantsPublic,
} from '../../db/schema.ts'
import { notFound, RemovedError } from '../lib/errors.ts'
import type { AppEnv } from '../type.ts'

type Group = Omit<typeof groups.$inferSelect, 'ownerId'>

export type GroupEnv = AppEnv & {
  Variables: { group: Group; role: 'owner' | 'manager' }
}

export type TenantEnv = GroupEnv & {
  Variables: { tenant: typeof tenants.$inferSelect }
}

const qb = new QueryBuilder()

const isMember = (accountId: string) =>
  and(eq(members.groupId, groups.id), eq(members.accountId, accountId))

const groupAndMember = {
  group: groupsPublic,
  ownerId: groups.ownerId,
  member: { accountId: members.accountId, removedAt: members.removedAt },
}

type Found = {
  group: Group
  ownerId: string
  member: { removedAt: string | null } | null
}

const roleOf = (accountId: string, { group, ownerId, member }: Found) => {
  if (ownerId === accountId) return 'owner'
  if (member?.removedAt) throw new RemovedError(group.name)
  return member && 'manager'
}

// for everything under /groups/:groupId
export const groupAccess = createMiddleware<GroupEnv, '/:groupId'>(
  async (c, next) => {
    const { db, accountId } = c.var
    const [row] = await db
      .select(groupAndMember)
      .from(groups)
      .leftJoin(members, isMember(accountId))
      .where(eq(groups.id, c.req.param('groupId')))

    const role = row && roleOf(accountId, row)
    if (!role) throw notFound('Group')
    c.set('group', row.group)
    c.set('role', role)
    await next()
  },
)

// for everything under /tenants/:tenantId
export const tenantAccess = createMiddleware<TenantEnv, '/:tenantId'>(
  async (c, next) => {
    const { db, accountId } = c.var
    const [row] = await db
      .select({ ...groupAndMember, tenant: tenantsPublic })
      .from(tenants)
      .innerJoin(groups, eq(groups.id, tenants.groupId))
      .leftJoin(members, isMember(accountId))
      .where(eq(tenants.id, c.req.param('tenantId')))

    const role = row && roleOf(accountId, row)
    if (!role) throw notFound('Tenant')
    c.set('group', row.group)
    c.set('role', role)
    c.set('tenant', row.tenant)
    await next()
  },
)

// after groupAccess or tenantAccess
export const ownerOnly = createMiddleware<GroupEnv>(async (c, next) => {
  if (c.var.role !== 'owner')
    throw new HTTPException(403, { message: 'Only the owner can do this' })
  await next()
})

// the same rule as a condition, for lists and for addresses without the group or tenant in them
export const canAccessGroup = (
  accountId: string,
  groupId: SQLiteColumn | string,
) => {
  const owned = qb
    .select({ id: groups.id })
    .from(groups)
    .where(eq(groups.ownerId, accountId))
  const joined = qb
    .select({ id: members.groupId })
    .from(members)
    .where(and(eq(members.accountId, accountId), isNull(members.removedAt)))
  return sql`${groupId} IN ${owned.union(joined)}`
}

export const canAccessTenant = (
  accountId: string,
  tenantId: SQLiteColumn | string,
) => {
  const reachable = qb
    .select({ id: tenants.id })
    .from(tenants)
    .where(canAccessGroup(accountId, tenants.groupId))
  return sql`${tenantId} IN ${reachable}`
}
