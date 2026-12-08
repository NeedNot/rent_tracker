import * as z from 'zod'
import { prefixedIdSchema, schemaWithIds } from './id.ts'

export const groupSchema = schemaWithIds({
  id: prefixedIdSchema('grp'),
  // USPS address line length limit; unlikely to be hit.
  name: z.string().trim().min(1).max(46),
  createdAt: z.string(),
})

export type Group = z.infer<typeof groupSchema>

export const createGroupSchema = groupSchema.pick({
  name: true,
})

export const selectGroupSchema = groupSchema.pick({
  id: true,
})

export const updateGroupSchema = createGroupSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
