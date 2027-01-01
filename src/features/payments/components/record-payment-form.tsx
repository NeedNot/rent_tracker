import { useState } from 'react'
import Button from '../../../components/ui/button'
import Message from '../../../components/ui/message'
import { formatCents } from '../../../utils/currency'
import type { Statement } from '../../ledger/types/statement'
import BalanceEffect from '../../tenants/components/balance-effect'
import { balanceLeft, newBalance } from '../../tenants/types/balance-words'
import type { DaysLeft } from '../../leases/types/loose-ends'
import {
  creditDraft,
  newPaymentDraft,
  toNewPayment,
  type NewPayment,
  type PaymentDraft,
} from '../types/payment-draft'
import { paymentWord } from '../types/payment-method'
import { findRepeat, repeatWarning } from '../types/repeat-payment'
import PaymentForm from './payment-form'

type RecordPaymentFormProps = {
  statement: Statement
  // fills in the credit for a tenant who leaves partway through a month
  daysLeft?: DaysLeft
  saving: boolean
  onSave: (payment: NewPayment) => void
  onCancel: () => void
}

export default function RecordPaymentForm({
  statement: { tenant, balanceCents, rows, months },
  daysLeft,
  saving,
  onSave,
  onCancel,
}: RecordPaymentFormProps) {
  const { name: tenantName, today } = tenant
  const [draft, setDraft] = useState(() =>
    daysLeft
      ? creditDraft(daysLeft, tenantName, today)
      : newPaymentDraft(balanceCents, rows, today),
  )
  // whether the question about a repeat was asked
  const [asked, setAsked] = useState(false)
  const payment = toNewPayment(draft)
  const repeat = payment && findRepeat(rows, payment)
  const question =
    asked && payment && repeat
      ? repeatWarning({ repeat, payment, tenantName, balanceCents, today })
      : undefined

  const word = paymentWord(draft.method)
  const saveLabel = draft.amountCents
    ? `Save ${formatCents(draft.amountCents)} ${word}`
    : `Save ${word}`

  return (
    <PaymentForm
      draft={draft}
      onChange={(changes: Partial<PaymentDraft>) => {
        setDraft((current) => ({ ...current, ...changes }))
        setAsked(false)
      }}
      today={today}
      months={months}
      saving={saving}
      saveLabel={question ? 'Save it anyway' : saveLabel}
      onSave={(valid) => {
        if (repeat && !asked) setAsked(true)
        else onSave(valid)
      }}
      secondButton={
        question && (
          <Button variant="secondary" disabled={saving} onClick={onCancel}>
            Don’t save
          </Button>
        )
      }
    >
      {question ? (
        <Message tone="info" title="Did you already record this?">
          {question}
        </Message>
      ) : (
        <BalanceEffect
          effect={(word === 'credit' ? newBalance : balanceLeft)(
            tenantName,
            balanceCents - (draft.amountCents ?? 0),
          )}
        />
      )}
    </PaymentForm>
  )
}
