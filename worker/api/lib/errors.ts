import type { ErrorHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'

export type ApiError = { error: { message: string; issues?: unknown } }

export const onError: ErrorHandler = (err, c) => {
  if (err instanceof HTTPException) {
    if (err.status >= 500) console.error(err.cause ?? err)
    const issues = err.status === 400 ? err.cause : undefined
    return c.json<ApiError>(
      { error: { message: err.message, issues } },
      err.status,
    )
  }

  console.error(err)
  return c.json<ApiError>({ error: { message: 'Internal server error' } }, 500)
}

export const isForeignKeyError = (err: unknown): boolean => {
  for (let e = err; e instanceof Error; e = e.cause)
    if (e.message.includes('FOREIGN KEY constraint failed')) return true
  return false
}
