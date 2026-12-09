import * as z from 'zod'
import type { TenantContact } from '../../db/schema.ts'
import { groupSchema } from './groups.ts'
import { prefixedIdSchema, schemaWithIds } from './id.ts'
import { tenantRulesSchema } from './tenant-rules.ts'

export const tenantContactSchema = z.object({
  name: z.string().trim().optional(),
  email: z.string().trim().optional(),
  phone: z.string().trim().optional(),
}) satisfies z.ZodType<TenantContact>

export const tenantSchema = schemaWithIds({
  id: prefixedIdSchema('ten'),
  groupId: prefixedIdSchema('grp'),
  name: z.string().trim().min(1).max(32),
  contact: tenantContactSchema.nullable(),
  rules: tenantRulesSchema,
  notes: z.string().trim().max(1000).nullable(),
  depositCents: z.int().nonnegative().nullable(),
  createdAt: z.string(),
})

export type Tenant = z.infer<typeof tenantSchema>

export const createTenantSchema = tenantSchema
  .pick({
    groupId: true,
    name: true,
    contact: true,
    rules: true,
    notes: true,
    depositCents: true,
  })
  .partial({ contact: true, rules: true, notes: true, depositCents: true })

export const listTenantsSchema = schemaWithIds({
  groupId: groupSchema.shape.id,
})

export const selectTenantSchema = tenantSchema.pick({ id: true })

export const updateTenantSchema = tenantSchema
  .pick({
    name: true,
    contact: true,
    rules: true,
    notes: true,
    depositCents: true,
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
