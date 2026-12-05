import { Hono } from 'hono'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import { createTenantSchema, selectTenantSchema } from '../schemas/tenants.ts'
import {
  groups,
  nowIso,
  tenants,
  tenantsPublic,
  type TenantContact,
} from '../../db/schema.ts'
import { prefixedId } from '../../lib/id.ts'
import { HTTPException } from 'hono/http-exception'
import { and, eq, sql } from 'drizzle-orm'

const app = new Hono<AppEnv>()
  // create tenant in a group owned by user
  .post('/', zValidator('json', createTenantSchema), async (c) => {
    const { groupId, name, contact } = c.req.valid('json')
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
  // get tenant by id
  .get('/:id', zValidator('param', selectTenantSchema), async (c) => {
    const { db, userId } = c.var
    const { id } = c.req.valid('param')
    const [result] = await db
      .select(tenantsPublic)
      .from(tenants)
      .innerJoin(groups, eq(groups.id, tenants.groupId))
      .where(and(eq(tenants.id, id), eq(groups.ownerId, userId)))

    if (!result)
      throw new HTTPException(404, { message: 'Tenant with that id not found' })
    return c.json(result)
  })

export default app
