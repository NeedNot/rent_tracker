import type { TenantRules } from '../db/schema.ts'

export const defaultRules = {
  paymentOrder: 'rentFirst',
  gracePeriodDays: 5,
  lateFeeAmount: 5000,
  lateFeeUnit: 'cents',
} satisfies TenantRules
