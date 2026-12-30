import type { TenantRules } from '../../worker/db/schema'
import { formatCount } from './format-count'

export const lateFeeCents = (
  {
    lateFeeAmount,
    lateFeeUnit,
  }: Pick<TenantRules, 'lateFeeAmount' | 'lateFeeUnit'>,
  rentCents: number,
) =>
  lateFeeUnit === 'cents'
    ? lateFeeAmount
    : Math.round((rentCents * lateFeeAmount) / 10_000)

export const lateFeeUnitOptions: {
  value: TenantRules['lateFeeUnit']
  label: string
}[] = [
  { value: 'cents', label: 'Dollar amount' },
  { value: 'basisPoints', label: 'Percent of rent' },
]

export const gracePeriodOptions = Array.from({ length: 31 }, (_, days) => ({
  value: days,
  label: days === 0 ? 'None' : formatCount(days, 'day'),
}))
