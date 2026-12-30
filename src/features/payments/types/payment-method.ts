import type { PaymentMethod as SavedMethod } from '../../../../worker/db/schema'

// the API has no Venmo yet, see api/venmo.ts
export type PaymentMethod = SavedMethod | 'venmo'

export const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: 'zelle', label: 'Zelle' },
  { value: 'cash', label: 'Cash' },
  { value: 'check', label: 'Check' },
  { value: 'venmo', label: 'Venmo' },
  { value: 'bankTransfer', label: 'Transfer' },
  { value: 'other', label: 'Other' },
]

// after an amount: "$950 by Zelle"
export const paidBy: Record<PaymentMethod, string> = {
  zelle: 'by Zelle',
  cash: 'in cash',
  check: 'by check',
  venmo: 'by Venmo',
  bankTransfer: 'by transfer',
  other: '',
}
