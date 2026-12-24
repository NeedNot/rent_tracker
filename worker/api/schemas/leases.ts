import * as z from 'zod'
import { tenantSchema } from './tenants.ts'
import { prefixedIdSchema, schemaWithIds } from './id.ts'

const lastDayAfterFirstDay = (data: {
  firstDay?: string
  lastDay?: string | null
}) => !data.firstDay || !data.lastDay || data.lastDay >= data.firstDay

// works for dates and months; catches year typos like 0026-01-01
export const from2000 = (value: string) => value >= '2000'

// an early typo would make the ledger walk ~24,000 months
const firstDaySchema = z.iso
  .date({ abort: true })
  .refine(from2000, 'firstDay must be in 2000 or later')

const lastDayMessage = {
  message: 'lastDay must be on or after firstDay',
  path: ['lastDay'],
}

export const leaseSchema = schemaWithIds({
  id: prefixedIdSchema('lse'),
  tenantId: prefixedIdSchema('ten'),
  rentCents: z.int().nonnegative(),
  dueDay: z.int().min(1).max(31),
  firstDay: firstDaySchema,
  lastDay: z.iso.date().nullable(),
  createdAt: z.string(),
}).extend({
  // the next lease, when this lease ends automatically the day before it; null when lastDay was set by hand or the lease is open-ended
  closedByLeaseId: prefixedIdSchema('lse').nullable(),
})

export type Lease = z.infer<typeof leaseSchema>

export const createLeaseSchema = leaseSchema
  .pick({
    tenantId: true,
    rentCents: true,
    dueDay: true,
    firstDay: true,
    lastDay: true,
  })
  .partial({ lastDay: true })
  .refine(lastDayAfterFirstDay, lastDayMessage)

export const listLeasesSchema = schemaWithIds({
  tenantId: tenantSchema.shape.id,
})

export const selectLeaseSchema = leaseSchema.pick({ id: true })

export const updateLeaseSchema = leaseSchema
  .pick({ firstDay: true, lastDay: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
  .refine(lastDayAfterFirstDay, lastDayMessage)
