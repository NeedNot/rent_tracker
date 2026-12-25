import type { ValidationTargets } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { zValidator as zv } from '@hono/zod-validator'
import * as z from 'zod'

// Same media types Hono parses as JSON. For anything else it validates {}.
const jsonMediaType = /^application\/([\w.-]+\+)?json$/i

const isJson = (contentType = '') =>
  jsonMediaType.test(contentType.split(';')[0]!.trim())

export const zValidator = <
  S extends z.ZodType,
  T extends keyof ValidationTargets,
>(
  target: T,
  schema: S,
) =>
  zv(target, schema, (result, c) => {
    if (target === 'json' && !isJson(c.req.header('Content-Type'))) {
      throw new HTTPException(415, {
        message: 'Content-Type must be application/json',
      })
    }
    if (!result.success) {
      throw new HTTPException(400, {
        message: 'Invalid request',
        cause: z.treeifyError(result.error),
      })
    }
  })
