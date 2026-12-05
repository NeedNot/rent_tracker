import z from 'zod'
import { prefixedIdLength } from '../../lib/id.ts'
import type { TenantContact } from '../../db/schema.ts'
import { groupSchema } from './groups.ts'

export const tenantContactSchema = z.object({
  name: z.string().trim().optional(),
  email: z.string().trim().optional(),
  phone: z.string().trim().optional(),
}) satisfies z.ZodType<TenantContact>

export const tenantSchema = z.object({
  id: z.string().startsWith('ten_').length(prefixedIdLength('ten')),
  groupId: z.string(),
  name: z.string().trim().min(1).max(32),
  contact: tenantContactSchema.nullable(),
  createdAt: z.string(),
})

export type Tenant = z.infer<typeof tenantSchema>

export const createTenantSchema = tenantSchema
  .pick({ groupId: true, name: true, contact: true })
  .partial({ contact: true })

export const listTenantsSchema = z.object({ groupId: groupSchema.shape.id })

export const selectTenantSchema = tenantSchema.pick({ id: true })

export const updateTenantSchema = tenantSchema
  .pick({ name: true, contact: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
