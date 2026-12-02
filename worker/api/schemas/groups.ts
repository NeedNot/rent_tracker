import * as z from 'zod'
import { prefixedIdLength } from '../../lib/id.ts'

export const groupSchema = z.object({
  id: z.string().startsWith('grp_').length(prefixedIdLength('grp')),
  name: z.string().trim().min(1).max(46), //USPS address length limit. Unlikely to be hit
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
