import { DrizzleQueryError } from 'drizzle-orm'
import type { ErrorHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'

export type ApiError = { error: { message: string; issues?: unknown } }

export class ValidationError extends HTTPException {
  issues: unknown

  constructor(issues: unknown) {
    super(400, { message: 'Invalid request' })
    this.issues = issues
  }
}

export const notFound = (resource: string) =>
  new HTTPException(404, { message: `${resource} with that id not found` })

// a DrizzleQueryError's message, stack and params all hold the bound values
const logError = (err: unknown) => {
  if (err instanceof DrizzleQueryError)
    console.error('Failed query:', err.query, err.cause)
  else console.error(err)
}

export const onError: ErrorHandler = (err, c) => {
  if (err instanceof HTTPException) {
    if (err.status >= 500) logError(err.cause ?? err)
    // Hono's own middleware puts its headers on err.res and leaves the message empty
    err.res?.headers.forEach((value, name) => {
      if (name !== 'content-type' && name !== 'content-length')
        c.header(name, value, { append: true })
    })
    const message = err.message || 'Request failed'
    const issues = err instanceof ValidationError ? err.issues : undefined
    return c.json<ApiError>({ error: { message, issues } }, err.status)
  }

  logError(err)
  return c.json<ApiError>({ error: { message: 'Internal server error' } }, 500)
}
