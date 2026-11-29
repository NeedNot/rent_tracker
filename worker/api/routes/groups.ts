import { Hono } from "hono";
import { createGroupSchema, type Group } from "../schemas/groups.ts";
import type { AppEnv } from "../type.ts";
import { zValidator } from "../lib/validator.ts";
import { HTTPException } from "hono/http-exception";

const DEV_ACCOUNT_ID = "DEV"

const app = new Hono<AppEnv>()
    .post("/", zValidator("json", createGroupSchema), async (c) => {
        const { name } = c.req.valid('json')
        const result = await c.env.db.prepare("INSERT INTO groups (ownerId, name) VALUES (?, ?) RETURNING id, name, createdAt").bind(DEV_ACCOUNT_ID, name).first<Group>()
        
        if (!result) throw new HTTPException(500, { message: "Failed to create group" })
        return c.json(result);
    })

export default app