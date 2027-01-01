import type { PaymentMethod as SavedMethod } from '../../../../worker/db/schema'

// The API has no Venmo and no credit yet, see api/saved-method.ts. A credit is rent that
// doesn't have to be paid: no money came in.
export type PaymentMethod = SavedMethod | 'venmo' | 'credit'

export const paymentMethods: { value: PaymentMethod; label: string }[] = [
  { value: 'zelle', label: 'Zelle' },
  { value: 'cash', label: 'Cash' },
  { value: 'check', label: 'Check' },
  { value: 'venmo', label: 'Venmo' },
  { value: 'bankTransfer', label: 'Transfer' },
  { value: 'credit', label: 'Credit' },
  { value: 'other', label: 'Other' },
]

// after an amount: "$950 by Zelle"
export const paidBy: Record<PaymentMethod, string> = {
  zelle: 'by Zelle',
  cash: 'in cash',
  check: 'by check',
  venmo: 'by Venmo',
  bankTransfer: 'by transfer',
  credit: 'as a credit',
  other: '',
}

// what it is called: "Edit credit"
export const paymentWord = (method: PaymentMethod | null) =>
  method === 'credit' ? 'credit' : 'payment'
