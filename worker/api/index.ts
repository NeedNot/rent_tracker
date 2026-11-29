import { Hono } from "hono"
import lists from "./routes/lists.ts"

const app = new Hono()
    .basePath("/api")
    .route("/lists", lists)

export default app
export type AppType = typeof app