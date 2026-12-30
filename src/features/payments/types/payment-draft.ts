import { dayError } from '../../../utils/day-error'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { PaymentMethod } from './payment-method'

// the API's limit of 256, less the "Venmo: " that api/venmo.ts adds for now
export const MAX_NOTE_LENGTH = 249

export type PaymentDraft = {
  amountCents: number | null
  method: PaymentMethod
  // null while it is empty or half typed
  paidOn: string | null
  note: string
}

// all that is owed, paid today the way it was last time
export const newPaymentDraft = (
  balanceCents: number,
  // oldest first
  rows: LedgerEntry[],
  today: string,
): PaymentDraft => {
  const last = rows.findLast(
    ({ type, status }) => type === 'payment' && status === 'active',
  )
  return {
    amountCents: balanceCents > 0 ? balanceCents : null,
    method: last?.method ?? 'zelle',
    paidOn: today,
    note: '',
  }
}

export const savedPaymentDraft = ({
  amountCents,
  method,
  date,
  note,
}: LedgerEntry): PaymentDraft => ({
  amountCents,
  method: method ?? 'other',
  paidOn: date,
  note: note ?? '',
})

// in the order of the fields
export const paymentErrors = (draft: PaymentDraft, today: string) => ({
  amount: draft.amountCents ? undefined : 'Enter an amount',
  paidOn: dayError(draft.paidOn, today),
})

// null until the amount and the date are filled in
export const toNewPayment = ({
  amountCents,
  method,
  paidOn,
  note,
}: PaymentDraft) =>
  amountCents && paidOn
    ? { amountCents, method, paidOn, note: note.trim() || null }
    : null

export type NewPayment = NonNullable<ReturnType<typeof toNewPayment>>
