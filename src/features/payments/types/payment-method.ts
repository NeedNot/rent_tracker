import type { PaymentMethod } from '../../../../worker/db/schema'

export type { PaymentMethod }

export const paymentMethods = [
  { value: 'zelle', label: 'Zelle' },
  { value: 'check', label: 'Check' },
  { value: 'cash', label: 'Cash' },
  { value: 'bankTransfer', label: 'Bank transfer' },
  { value: 'other', label: 'Other' },
] as const satisfies { value: PaymentMethod; label: string }[]
