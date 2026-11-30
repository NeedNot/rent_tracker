import { Hono } from "hono";
import { createGroupSchema, selectGroupSchema, updateGroupSchema } from "../schemas/groups.ts";
import type { AppEnv } from "../type.ts";
import { zValidator } from "../lib/validator.ts";
import { HTTPException } from "hono/http-exception";
import { groups } from "../../db/schema.ts";
import { createDb } from "../../db/index.ts";
import { and, asc, eq } from "drizzle-orm";

const app = new Hono<AppEnv>()
    // create group
    .post("/", zValidator("json", createGroupSchema), async (c) => {
        const { name } = c.req.valid('json')
        const userId = c.get('userId')
        const db = createDb(c.env.db)
        const [result] = await db
            .insert(groups)
            .values({ ownerId: userId, name })
            .returning({ id: groups.id, ownerId: groups.ownerId, name: groups.name, createdAt: groups.createdAt })

        if (!result) throw new HTTPException(500, { message: "Failed to create group" })
        return c.json(result, 201);
    })
    // list all groups owned by account
    .get("/", async (c) => {
        const userId = c.get('userId')
        const db = createDb(c.env.db)
        const result = await db.select().from(groups).where(eq(groups.ownerId, userId)).orderBy(asc(groups.createdAt))

        return c.json(result)
    })
    // get group by id
    .get("/:id", zValidator("param", selectGroupSchema), async (c) => {
        const { id } = c.req.valid('param')
        const userId = c.get('userId')
        const db = createDb(c.env.db)
        const [result] = await db
        .select().from(groups).where(and(eq(groups.id, id), eq(groups.ownerId, userId)))
        
        if (!result) throw new HTTPException(404, { message: "Group with that id not found" })
        return c.json(result)
    })
    // update group by id
    .patch("/:id", zValidator("param", selectGroupSchema), zValidator("json", updateGroupSchema), async (c) => {
        const { id } = c.req.valid('param')
        const updates = c.req.valid('json')
        const userId = c.get('userId')
        const db = createDb(c.env.db)
        const [result] = await db
            .update(groups)
            .set(updates)
            .where(and(eq(groups.id, id), eq(groups.ownerId, userId)))
            .returning()

        if (!result) throw new HTTPException(404, { message: "Group with that id not found" })
        return c.json(result)
    })
    // delete group by id
    .delete("/:id", zValidator("param", selectGroupSchema), async (c) => {
        const { id } = c.req.valid('param')
        const userId = c.get('userId')
        const db = createDb(c.env.db)
        const [result] = await db
            .delete(groups)
            .where(and(eq(groups.id, id), eq(groups.ownerId, userId)))
            .returning({ deletedId: groups.id })

        if (!result) throw new HTTPException(404, { message: "Group with that id not found" })
        return c.body(null, 204)
    })

export default app
