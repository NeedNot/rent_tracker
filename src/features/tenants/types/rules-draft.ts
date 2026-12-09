import type { TenantRules } from '../../../../worker/db/schema'
import { fromHundredths, toHundredths } from '../../../lib/hundredths'

export type RulesDraft = Omit<TenantRules, 'lateFeeAmount'> & {
  lateFee: string
}

export const toRulesDraft = ({
  lateFeeAmount,
  ...rules
}: TenantRules): RulesDraft => ({
  ...rules,
  lateFee: lateFeeAmount === 0 ? '' : fromHundredths(lateFeeAmount),
})

export const toTenantRules = ({
  lateFee,
  ...rules
}: RulesDraft): TenantRules => ({
  ...rules,
  lateFeeAmount: toHundredths(lateFee),
})
