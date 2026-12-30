import type { LedgerEntry } from '../../../../worker/api/schemas/ledger'
import { formatMonth } from '../../../utils/date'

export type { LedgerEntry }

const paymentNames = {
  zelle: 'Zelle payment',
  check: 'Check',
  cash: 'Cash payment',
  bankTransfer: 'Bank transfer',
  other: 'Payment',
}

export const entryName = ({ type, month, method, note }: LedgerEntry) => {
  if (type === 'rent') return `${formatMonth(month)} rent`
  if (type === 'lateFee') return 'Late fee'
  if (type === 'charge') return note ?? 'Charge'
  // a check's number is kept in its note
  if (method === 'check' && note && /^\d+$/.test(note)) return `Check ${note}`
  return paymentNames[method ?? 'other']
}

// why an entry doesn't count
export const entryNote = ({ type, status }: LedgerEntry) => {
  if (status === 'bounced') return 'Bounced, not counted'
  if (status === 'cancelled') return type === 'lateFee' ? 'Waived' : 'Cancelled'
  return undefined
}
