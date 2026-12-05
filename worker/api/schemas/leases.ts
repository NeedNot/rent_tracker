import z from 'zod'
import { prefixedIdLength } from '../../lib/id.ts'
import { tenantSchema } from './tenants.ts'

const lastDayAfterFirstDay = (data: {
  firstDay?: string
  lastDay?: string | null
}) => !data.firstDay || !data.lastDay || data.lastDay >= data.firstDay

const lastDayMessage = {
  message: 'lastDay must be on or after firstDay',
  path: ['lastDay'],
}

export const leaseSchema = z.object({
  id: z.string().startsWith('lse_').length(prefixedIdLength('lse')),
  tenantId: z.string(),
  rentCents: z.int().nonnegative(),
  dueDay: z.int().min(1).max(31),
  depositCents: z.int().nonnegative(),
  firstDay: z.iso.date(),
  lastDay: z.iso.date().nullable(),
  createdAt: z.string(),
})

export type Lease = z.infer<typeof leaseSchema>

export const createLeaseSchema = leaseSchema
  .pick({
    tenantId: true,
    rentCents: true,
    dueDay: true,
    depositCents: true,
    firstDay: true,
    lastDay: true,
  })
  .partial({ lastDay: true })
  .refine(lastDayAfterFirstDay, lastDayMessage)

export const listLeasesSchema = z.object({ tenantId: tenantSchema.shape.id })

export const selectLeaseSchema = leaseSchema.pick({ id: true })

export const updateLeaseSchema = leaseSchema
  .pick({
    rentCents: true,
    dueDay: true,
    depositCents: true,
    firstDay: true,
    lastDay: true,
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  })
  .refine(lastDayAfterFirstDay, lastDayMessage)
