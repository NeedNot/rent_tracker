import { dayError } from '../../../utils/day-error'
import { firstName } from '../../../utils/first-name'
import { formatDay } from '../../../utils/date'
import type { DaysLeft } from '../../leases/types/loose-ends'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { PaymentMethod } from './payment-method'

// the API's limit of 256, less the "Credit for 2026-12: " that api/saved-method.ts adds for now
export const MAX_NOTE_LENGTH = 236

export type PaymentDraft = {
  amountCents: number | null
  method: PaymentMethod
  // null while it is empty or half typed
  paidOn: string | null
  note: string
  // only for a credit: "2026-12"
  forMonth: string
}

// all that is owed, paid today the way it was last time
export const newPaymentDraft = (
  balanceCents: number,
  // oldest first
  rows: LedgerEntry[],
  today: string,
): PaymentDraft => {
  const last = rows.findLast(
    ({ type, status, method }) =>
      type === 'payment' && status === 'active' && method !== 'credit',
  )
  return {
    amountCents: balanceCents > 0 ? balanceCents : null,
    method: last?.method ?? 'zelle',
    paidOn: today,
    note: '',
    forMonth: today.slice(0, 7),
  }
}

// for the part of a month after a tenant leaves
export const creditDraft = (
  { amountCents, month, lastDay }: DaysLeft,
  tenantName: string,
  today: string,
): PaymentDraft => ({
  amountCents,
  method: 'credit',
  paidOn: today,
  note: `${firstName(tenantName)} ${lastDay < today ? 'left' : 'leaves'} on ${formatDay(lastDay, today)}`,
  forMonth: month,
})

export const savedPaymentDraft = ({
  amountCents,
  method,
  date,
  note,
  month,
}: LedgerEntry): PaymentDraft => ({
  amountCents,
  method: method ?? 'other',
  paidOn: date,
  note: note ?? '',
  forMonth: month,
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
  forMonth,
}: PaymentDraft) =>
  amountCents && paidOn
    ? {
        amountCents,
        method,
        paidOn,
        note: note.trim() || null,
        forMonth: method === 'credit' ? forMonth : null,
      }
    : null

export type NewPayment = NonNullable<ReturnType<typeof toNewPayment>>
