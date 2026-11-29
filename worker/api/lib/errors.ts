import type { ErrorHandler } from "hono";
import { HTTPException } from "hono/http-exception";

export type ApiError = { error: { message: string; issues?: unknown } }

export const onError: ErrorHandler = (err, c) => {
    if (err instanceof HTTPException) {
        return c.json<ApiError>({ error: { message: err.message, issues: err.cause } }, err.status)
    }
    
    console.error(err)
    return c.json<ApiError>({ error: { message: "Internal server error" } }, 500)
}