import { createMiddleware } from "hono/factory"
import type { AppEnv } from "../type.ts"

const DEV_ACCOUNT_ID = "DEV"

export const auth = createMiddleware<AppEnv>(async (c, next) => {
    c.set("userId", DEV_ACCOUNT_ID)
    await next()
})
