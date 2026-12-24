import * as z from 'zod'
import { tenantSchema } from './tenants.ts'
import { prefixedIdSchema, schemaWithIds } from './id.ts'
import { from2000 } from './leases.ts'
import { noteSchema } from './note.ts'
import { chargeTypes } from '../../db/schema.ts'

export const chargeTypeSchema = z.enum(chargeTypes)

export const chargeSchema = schemaWithIds({
  id: prefixedIdSchema('chg'),
  tenantId: prefixedIdSchema('ten'),
  type: chargeTypeSchema,
  amountCents: z.int().positive(),
  chargedOn: z.iso
    .date()
    .refine(from2000, 'chargedOn must be in 2000 or later'),
  forMonth: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected YYYY-MM')
    .refine(from2000, 'forMonth must be in 2000 or later')
    .nullable(),
  note: noteSchema(256),
  cancelled: z.boolean(),
  createdAt: z.string(),
})

export type Charge = z.infer<typeof chargeSchema>

export const forMonthMessage =
  'forMonth is required for late fees and must be null otherwise'

export const createChargeSchema = chargeSchema
  .pick({
    tenantId: true,
    type: true,
    amountCents: true,
    chargedOn: true,
    forMonth: true,
    note: true,
  })
  .partial({ forMonth: true, note: true })
  .refine((data) => (data.type === 'lateFee') === (data.forMonth != null), {
    message: forMonthMessage,
    path: ['forMonth'],
  })

export const listChargesSchema = schemaWithIds({
  tenantId: tenantSchema.shape.id,
})

export const selectChargeSchema = chargeSchema.pick({ id: true })

// type and forMonth are checked together by the database, since a patch may change only one
export const updateChargeSchema = chargeSchema
  .pick({
    type: true,
    amountCents: true,
    chargedOn: true,
    forMonth: true,
    note: true,
    cancelled: true,
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
