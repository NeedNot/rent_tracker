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

const hasErrorMessage = (err: unknown, text: string): boolean => {
  for (let e = err; e instanceof Error; e = e.cause)
    if (e.message.includes(text)) return true
  return false
}

export const isForeignKeyError = (err: unknown) =>
  hasErrorMessage(err, 'FOREIGN KEY constraint failed')

export const isLeaseOverlapError = (err: unknown) =>
  hasErrorMessage(err, 'leases_no_overlap')

export const isCheckError = (err: unknown) =>
  hasErrorMessage(err, 'CHECK constraint failed')
