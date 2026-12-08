import z from 'zod'
import type { TenantRules } from '../../db/schema.ts'

export const tenantRulesSchema = z.object({
  rentFirstPayments: z.boolean(),
  gracePeriodDays: z.int().nonnegative(),
  lateFeeAmount: z.number().nonnegative(),
  lateFeeAmountType: z.enum(['percent', 'cents']),
}) satisfies z.ZodType<TenantRules>
