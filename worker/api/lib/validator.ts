import type { ValidationTargets } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { zValidator as zv } from '@hono/zod-validator'
import * as z from 'zod'

export const zValidator = <
  S extends z.ZodType,
  T extends keyof ValidationTargets,
>(
  target: T,
  schema: S,
) =>
  zv(target, schema, (result) => {
    if (!result.success) {
      throw new HTTPException(400, {
        message: 'Invalid request',
        cause: z.treeifyError(result.error),
      })
    }
  })
