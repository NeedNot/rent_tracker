import * as z from 'zod'
import type { TenantRules } from '../../db/schema.ts'

export const tenantRulesSchema = z.object({
  paymentOrder: z.enum(['rentFirst', 'oldestFirst']),
  gracePeriodDays: z.int().nonnegative(),
  lateFeeAmount: z.int().nonnegative(),
  lateFeeUnit: z.enum(['cents', 'basisPoints']),
}) satisfies z.ZodType<TenantRules>
