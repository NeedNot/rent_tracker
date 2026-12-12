export const paymentMethods = [
  { value: 'zelle', label: 'Zelle' },
  { value: 'check', label: 'Check' },
  { value: 'cash', label: 'Cash' },
  { value: 'bankTransfer', label: 'Bank transfer' },
  { value: 'other', label: 'Other' },
] as const

export type PaymentMethod = (typeof paymentMethods)[number]['value']
