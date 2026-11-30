import { Hono } from "hono"
import groups from "./routes/groups.ts"
import type { AppEnv } from "./type.ts"
import { onError } from "./lib/errors.ts"
import { auth } from "./middleware/auth.ts"

const app = new Hono<AppEnv>()
    .basePath("/api")
    .use(auth)
    .route("/groups", groups)
    .onError(onError)

export default app
export type AppType = typeof app
