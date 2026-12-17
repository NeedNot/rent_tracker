import type { ChargeType } from '../../../../worker/db/schema'

export type { ChargeType }

export const chargeTypes = [
  { value: 'charge', label: 'Charge' },
  { value: 'lateFee', label: 'Late fee' },
] as const satisfies { value: ChargeType; label: string }[]
