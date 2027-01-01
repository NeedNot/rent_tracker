import type { LedgerEntry as SavedEntry } from '../../../../worker/api/schemas/ledger'
import { formatMonth, formatMonthName } from '../../../utils/date'
import { firstName } from '../../../utils/first-name'
import { reasonLabel } from '../../payments/types/cancel-reason'
import type { Actor, PaymentLog } from '../../payments/types/payment-log'
import type { PaymentMethod } from '../../payments/types/payment-method'

export type LedgerEntry = Omit<SavedEntry, 'method'> & {
  method: PaymentMethod | null
}

const paymentNames: Record<PaymentMethod, string> = {
  zelle: 'Zelle payment',
  check: 'Check payment',
  cash: 'Cash payment',
  venmo: 'Venmo payment',
  bankTransfer: 'Bank transfer',
  credit: 'Credit',
  other: 'Payment',
}

export const entryName = ({ type, month, method, note }: LedgerEntry) => {
  if (type === 'rent') return `${formatMonth(month)} rent`
  if (type === 'lateFee') return 'Late fee'
  if (type === 'charge') return note ?? 'Charge'
  return paymentNames[method ?? 'other']
}

const by = ({ name }: Actor) => (name ? `by ${firstName(name)}` : undefined)

// what happened to an entry since it was added, and the month a credit is for
export const entryNote = (
  { status, method, month, date }: LedgerEntry,
  log: PaymentLog | undefined,
) => {
  if (status === 'active') {
    const edited =
      log?.edited && ['Edited', by(log.edited)].filter(Boolean).join(' ')
    if (method !== 'credit') return edited ?? undefined
    return [`For ${formatMonthName(month, date)} rent`, edited]
      .filter(Boolean)
      .join('. ')
  }
  if (status === 'bounced') return 'Bounced'
  const { cancelled } = log ?? {}
  if (!cancelled || cancelled.reason === 'other') return 'Cancelled'
  return [reasonLabel(cancelled.reason), by(cancelled)]
    .filter(Boolean)
    .join(', ')
}
