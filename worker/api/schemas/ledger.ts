import * as z from 'zod'
import { schemaWithIds } from './id.ts'
import { tenantSchema } from './tenants.ts'

export const ledgerSchema = z.object({
  type: z.enum(['rent', 'payment', 'lateFee', 'custom']),
  id: z.string().nullable(),
  month: z.string().optional(),
  date: z.iso.date(),
  amountCents: z.int(),
  balanceAfterCents: z.int().nullable(),
  status: z.enum(['active', 'cancelled', 'bounced']),
  note: z.string().nullable(),
})

export type Ledger = z.infer<typeof ledgerSchema>

export const selectLedgerSchema = schemaWithIds({
  tenantId: tenantSchema.shape.id,
})
