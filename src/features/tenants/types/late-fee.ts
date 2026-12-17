import type { TenantRules } from '../../../../worker/db/schema'

export const lateFeeCents = (
  { lateFeeAmount, lateFeeUnit }: TenantRules,
  rentCents: number,
) =>
  lateFeeUnit === 'cents'
    ? lateFeeAmount
    : Math.round((rentCents * lateFeeAmount) / 10_000)
