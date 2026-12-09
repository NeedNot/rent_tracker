import { Hono } from 'hono'
import {
  createGroupSchema,
  selectGroupSchema,
  updateGroupSchema,
} from '../schemas/groups.ts'
import type { AppEnv } from '../type.ts'
import { zValidator } from '../lib/validator.ts'
import { isForeignKeyError } from '../../db/errors.ts'
import { HTTPException } from 'hono/http-exception'
import { groups, groupsPublic } from '../../db/schema.ts'
import { and, asc, eq } from 'drizzle-orm'

const app = new Hono<AppEnv>()
  // create group
  .post('/', zValidator('json', createGroupSchema), async (c) => {
    const { name, settings, defaultRules } = c.req.valid('json')
    const { db, userId } = c.var
    const [result] = await db
      .insert(groups)
      .values({ ownerId: userId, name, settings, defaultRules })
      .returning(groupsPublic)

    if (!result)
      throw new HTTPException(500, { message: 'Failed to create group' })
    return c.json(result, 201)
  })
  // list all groups owned by user
  .get('/', async (c) => {
    const { db, userId } = c.var
    const result = await db
      .select({
        id: groups.id,
        name: groups.name,
      })
      .from(groups)
      .where(eq(groups.ownerId, userId))
      .orderBy(asc(groups.createdAt), asc(groups.id))

    return c.json(result)
  })
  // get group by id
  .get('/:id', zValidator('param', selectGroupSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, userId } = c.var
    const [result] = await db
      .select(groupsPublic)
      .from(groups)
      .where(and(eq(groups.id, id), eq(groups.ownerId, userId)))

    if (!result)
      throw new HTTPException(404, { message: 'Group with that id not found' })
    return c.json(result)
  })
  // update group by id
  .patch(
    '/:id',
    zValidator('param', selectGroupSchema),
    zValidator('json', updateGroupSchema),
    async (c) => {
      const { id } = c.req.valid('param')
      const updates = c.req.valid('json')
      const { db, userId } = c.var
      const [result] = await db
        .update(groups)
        .set(updates)
        .where(and(eq(groups.id, id), eq(groups.ownerId, userId)))
        .returning(groupsPublic)

      if (!result)
        throw new HTTPException(404, {
          message: 'Group with that id not found',
        })
      return c.json(result)
    },
  )
  // delete group by id
  .delete('/:id', zValidator('param', selectGroupSchema), async (c) => {
    const { id } = c.req.valid('param')
    const { db, userId } = c.var
    const [result] = await db
      .delete(groups)
      .where(and(eq(groups.id, id), eq(groups.ownerId, userId)))
      .returning({ deletedId: groups.id })
      .catch((err) => {
        if (isForeignKeyError(err))
          throw new HTTPException(409, {
            message: 'Group still has tenants',
          })
        throw err
      })

    if (!result)
      throw new HTTPException(404, { message: 'Group with that id not found' })
    return c.body(null, 204)
  })

export default app
