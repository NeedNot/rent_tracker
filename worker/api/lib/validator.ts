import type { ValidationTargets } from 'hono'
import { zValidator as zv } from '@hono/zod-validator'
import * as z from 'zod'
import { ValidationError } from './errors.ts'

export const zValidator = <
  S extends z.ZodType,
  T extends keyof ValidationTargets,
>(
  target: T,
  schema: S,
) =>
  zv(target, schema, (result) => {
    if (!result.success) {
      throw new ValidationError(z.treeifyError(result.error))
    }
  })
