import * as z from 'zod'
import type { GroupSettings } from '../../db/schema.ts'
import { prefixedIdSchema, schemaWithIds } from './id.ts'
import { tenantRulesSchema } from './tenant-rules.ts'

const isTimeZone = (timeZone: string) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return true
  } catch {
    return false
  }
}

export const groupSettingsSchema = z.object({
  timeZone: z.string().refine(isTimeZone, 'Unknown time zone'),
}) satisfies z.ZodType<GroupSettings>

export const groupSchema = schemaWithIds({
  id: prefixedIdSchema('grp'),
  // USPS address line length limit; unlikely to be hit.
  name: z.string().trim().min(1).max(46),
  settings: groupSettingsSchema,
  defaultRules: tenantRulesSchema,
  createdAt: z.string(),
})

export type Group = z.infer<typeof groupSchema>

export const createGroupSchema = groupSchema.pick({
  name: true,
  settings: true,
  defaultRules: true,
})

export const selectGroupSchema = groupSchema.pick({
  id: true,
})

export const updateGroupSchema = createGroupSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
