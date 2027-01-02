import { Hono } from 'hono'
import { createGroupSchema, updateGroupSchema } from '../schemas/groups.ts'
import type { AppEnv } from '../type.ts'
import {
  canAccessGroup,
  groupAccess,
  ownerOnly,
  type GroupEnv,
} from '../middleware/access.ts'
import { ConstraintError, notFound } from '../lib/errors.ts'
import { zValidator } from '../lib/validator.ts'
import { isForeignKeyError } from '../../db/errors.ts'
import { HTTPException } from 'hono/http-exception'
import { groups, groupsPublic } from '../../db/schema.ts'
import { asc, eq } from 'drizzle-orm'

const group = new Hono<GroupEnv>()
  .basePath('/:groupId')
  .use(groupAccess)
  // get group by id
  .get('/', (c) => c.json(c.var.group))
  // update group by id
  .patch('/', zValidator('json', updateGroupSchema), async (c) => {
    const updates = c.req.valid('json')
    const { db, group } = c.var
    const [result] = await db
      .update(groups)
      .set(updates)
      .where(eq(groups.id, group.id))
      .returning(groupsPublic)

    if (!result) throw notFound('Group')
    return c.json(result)
  })
  // delete group by id
  .delete('/', ownerOnly, async (c) => {
    const { db, group } = c.var
    await db
      .delete(groups)
      .where(eq(groups.id, group.id))
      .catch((err) => {
        if (isForeignKeyError(err))
          throw new ConstraintError(409, 'Group still has tenants', err)
        throw err
      })

    return c.body(null, 204)
  })

const app = new Hono<AppEnv>()
  // create group
  .post('/', zValidator('json', createGroupSchema), async (c) => {
    const { name, settings, defaultRules } = c.req.valid('json')
    const { db, accountId } = c.var
    const [result] = await db
      .insert(groups)
      .values({ ownerId: accountId, name, settings, defaultRules })
      .returning(groupsPublic)

    if (!result)
      throw new HTTPException(500, { message: 'Failed to create group' })
    return c.json(result, 201)
  })
  // list your groups
  .get('/', async (c) => {
    const { db, accountId } = c.var
    const result = await db
      .select({
        id: groups.id,
        name: groups.name,
      })
      .from(groups)
      .where(canAccessGroup(accountId, groups.id))
      .orderBy(asc(groups.createdAt), asc(groups.id))

    return c.json(result)
  })
  .route('/', group)

export default app
