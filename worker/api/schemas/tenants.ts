import * as z from 'zod'
import type { TenantContact } from '../../db/schema.ts'
import { groupSchema } from './groups.ts'
import { prefixedIdSchema, schemaWithIds } from './id.ts'
import { noteSchema } from './note.ts'
import { tenantRulesSchema } from './tenant-rules.ts'

const contactField = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .optional()

// blank fields are dropped and a contact with no fields is stored as null
export const tenantContactSchema = z
  .strictObject({
    name: contactField,
    email: contactField,
    phone: contactField,
  })
  .transform((contact) =>
    Object.values(contact).some(Boolean) ? contact : null,
  ) satisfies z.ZodType<TenantContact | null>

const contactPatchField = z
  .string()
  .trim()
  .nullable()
  .transform((value) => value || null)
  .optional()

// an omitted field stays unchanged; null or blank clears it
const contactPatchSchema = z.strictObject({
  name: contactPatchField,
  email: contactPatchField,
  phone: contactPatchField,
})

export const tenantSchema = schemaWithIds({
  id: prefixedIdSchema('ten'),
  groupId: prefixedIdSchema('grp'),
  name: z.string().trim().min(1).max(32),
  contact: tenantContactSchema.nullable(),
  rules: tenantRulesSchema,
  notes: noteSchema(1000),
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
    rules: true,
    notes: true,
    depositCents: true,
  })
  .extend({ contact: contactPatchSchema.nullable() })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
