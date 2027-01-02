import { DrizzleQueryError } from 'drizzle-orm'
import type { ErrorHandler } from 'hono'
import { HTTPException } from 'hono/http-exception'

export type ApiError = {
  error: { message: string; issues?: unknown; removedFrom?: string }
}

export class ValidationError extends HTTPException {
  issues: unknown

  constructor(issues: unknown) {
    super(400, { message: 'Invalid request' })
    this.issues = issues
  }
}

// a database error the client can fix; its cause is logged but never sent
export class ConstraintError extends HTTPException {
  constructor(status: 400 | 409, message: string, cause: unknown) {
    super(status, { message, cause })
  }
}

// for someone who was in the group and was removed
export class RemovedError extends HTTPException {
  groupName: string

  constructor(groupName: string) {
    super(403, { message: 'You were removed from this group' })
    this.groupName = groupName
  }
}

export const notFound = (resource: string) =>
  new HTTPException(404, { message: `${resource} with that id not found` })

// a DrizzleQueryError's message, stack and params all hold the bound values
const logError = (err: unknown, log = console.error) => {
  if (err instanceof DrizzleQueryError)
    log('Failed query:', err.query, err.cause)
  else log(err)
}

export const onError: ErrorHandler = (err, c) => {
  if (err instanceof HTTPException) {
    if (err.status >= 500) logError(err.cause ?? err)
    else if (err instanceof ConstraintError) logError(err.cause, console.warn)
    // Hono's own middleware puts its headers on err.res and leaves the message empty
    err.res?.headers.forEach((value, name) => {
      if (name !== 'content-type' && name !== 'content-length')
        c.header(name, value, { append: true })
    })
    const message = err.message || 'Request failed'
    const issues = err instanceof ValidationError ? err.issues : undefined
    const removedFrom = err instanceof RemovedError ? err.groupName : undefined
    return c.json<ApiError>(
      { error: { message, issues, removedFrom } },
      err.status,
    )
  }

  logError(err)
  return c.json<ApiError>({ error: { message: 'Internal server error' } }, 500)
}
