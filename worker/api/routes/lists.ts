import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator"
import * as z from 'zod'

const createListSchema = z.object({
    title: z.string()
})

const app = new Hono()
    .get("/", (c) => c.json("lists"))
    .post("/", zValidator("json", createListSchema))

export default app