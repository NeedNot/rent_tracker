import * as z from 'zod'
import { tenantSchema } from './tenants.ts'
import { prefixedIdSchema, schemaWithIds } from './id.ts'
import { from2000 } from './leases.ts'
import { noteSchema } from './note.ts'
import { paymentMethods, paymentStatuses } from '../../db/schema.ts'

export const paymentMethodSchema = z.enum(paymentMethods)

export const paymentStatusSchema = z.enum(paymentStatuses)

export const paymentSchema = schemaWithIds({
  id: prefixedIdSchema('pay'),
  tenantId: prefixedIdSchema('ten'),
  amountCents: z.int().positive(),
  paidOn: z.iso.date().refine(from2000, 'paidOn must be in 2000 or later'),
  method: paymentMethodSchema,
  note: noteSchema(256),
  status: paymentStatusSchema,
  createdAt: z.string(),
})

export type Payment = z.infer<typeof paymentSchema>

export const createPaymentSchema = paymentSchema
  .pick({
    tenantId: true,
    amountCents: true,
    paidOn: true,
    method: true,
    note: true,
  })
  .partial({ note: true })

export const listPaymentsSchema = schemaWithIds({
  tenantId: tenantSchema.shape.id,
})

export const selectPaymentSchema = paymentSchema.pick({ id: true })

export const updatePaymentSchema = paymentSchema
  .pick({
    amountCents: true,
    paidOn: true,
    method: true,
    note: true,
    status: true,
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
