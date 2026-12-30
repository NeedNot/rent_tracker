import { describe, expect, it } from 'vitest'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import {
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
}

const payment = (more: Partial<LedgerEntry>) =>
  ({ type: 'payment', status: 'active', ...more }) as LedgerEntry

describe('newPaymentDraft', () => {
  it('starts with all that is owed, paid the way it was last time', () => {
    const rows = [
      payment({ method: 'zelle' }),
      payment({ method: 'cash' }),
      payment({ method: 'check', status: 'bounced' }),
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
    toNewPayment(savedPaymentDraft(payment({ ...saved, note })))
  expect(again('1042')).toEqual({
    amountCents: 1_050,
    method: 'check',
    paidOn: today,
    note: '1042',
  })
  expect(again(null)?.note).toBeNull()
})
