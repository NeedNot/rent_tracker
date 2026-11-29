import { Hono } from "hono";
import { createGroupSchema } from "../schemas/groups.ts";
import type { AppEnv } from "../type.ts";
import { zValidator } from "../lib/validator.ts";
import { HTTPException } from "hono/http-exception";
import { groups } from "../../db/schema.ts";
import { createDb } from "../../db/index.ts";

const DEV_ACCOUNT_ID = "DEV"

const app = new Hono<AppEnv>()
    .post("/", zValidator("json", createGroupSchema), async (c) => {
        const { name } = c.req.valid('json')
        const db = createDb(c.env.db)
        const [result] = await db
            .insert(groups)
            .values({ ownerId: DEV_ACCOUNT_ID, name })
            .returning({ id: groups.id, name: groups.name, createdAt: groups.createdAt })

        if (!result) throw new HTTPException(500, { message: "Failed to create group" })
        return c.json(result);
    })

export default app
