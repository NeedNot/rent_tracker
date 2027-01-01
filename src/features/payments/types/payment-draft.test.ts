import { describe, expect, it } from 'vitest'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { DaysLeft } from '../../leases/types/loose-ends'
import {
  creditDraft,
  newPaymentDraft,
  paymentErrors,
  savedPaymentDraft,
  toNewPayment,
  type PaymentDraft,
} from './payment-draft'

const today = '2026-12-21'

const draft: PaymentDraft = {
  amountCents: 65_000,
  method: 'zelle',
  paidOn: today,
  note: '',
  forMonth: '2026-12',
}

const payment = (more: Partial<LedgerEntry>) =>
  ({ type: 'payment', status: 'active', ...more }) as LedgerEntry

describe('newPaymentDraft', () => {
  it('starts with all that is owed, paid the way it was last time', () => {
    const rows = [
      payment({ method: 'zelle' }),
      payment({ method: 'cash' }),
      payment({ method: 'check', status: 'bounced' }),
      payment({ method: 'credit' }),
    ]
    expect(newPaymentDraft(65_000, rows, today)).toEqual({
      ...draft,
      method: 'cash',
    })
  })

  it('starts without an amount when nothing is owed', () => {
    expect(newPaymentDraft(0, [], today).amountCents).toBeNull()
    expect(newPaymentDraft(-5_000, [], today).amountCents).toBeNull()
  })
})

describe('paymentErrors', () => {
  const errors = (more: Partial<PaymentDraft>) =>
    paymentErrors({ ...draft, ...more }, today)

  it('takes a payment received today or earlier', () => {
    expect(errors({})).toEqual({ amount: undefined, paidOn: undefined })
  })

  it('refuses no amount and a day that is wrong', () => {
    expect(errors({ amountCents: null }).amount).toBeDefined()
    expect(errors({ amountCents: 0 }).amount).toBeDefined()
    expect(errors({ paidOn: null }).paidOn).toBeDefined()
  })
})

it('fills in a saved payment, and gives the same payment back', () => {
  const saved = { method: 'check', date: today, amountCents: 1_050 } as const
  const again = (note: string | null) =>
    toNewPayment(
      savedPaymentDraft(payment({ ...saved, note, month: '2026-12' })),
    )
  expect(again('1042')).toEqual({
    amountCents: 1_050,
    method: 'check',
    paidOn: today,
    note: '1042',
    forMonth: null,
  })
  expect(again(null)?.note).toBeNull()
})

it('gives only a credit a month', () => {
  expect(toNewPayment(draft)?.forMonth).toBeNull()
  expect(toNewPayment({ ...draft, method: 'credit' })?.forMonth).toBe('2026-12')
})

it('fills in the credit for a tenant who leaves partway', () => {
  const daysLeft: DaysLeft = {
    type: 'daysLeft',
    month: '2026-12',
    lastDay: '2026-12-20',
    days: 11,
    ofDays: 31,
    rentCents: 155_000,
    amountCents: 55_000,
  }
  expect(creditDraft(daysLeft, 'Dana Whitfield', today)).toEqual({
    amountCents: 55_000,
    method: 'credit',
    paidOn: today,
    note: 'Dana left on Dec 20',
    forMonth: '2026-12',
  })
  expect(creditDraft(daysLeft, 'Dana Whitfield', '2026-12-18').note).toBe(
    'Dana leaves on Dec 20',
  )
})
