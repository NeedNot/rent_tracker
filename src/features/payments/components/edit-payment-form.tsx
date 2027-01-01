import { useState } from 'react'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import BalanceEffect from '../../tenants/components/balance-effect'
import type { RentMonth } from '../../ledger/types/rent-month'
import { changedBalance } from '../../tenants/types/balance-words'
import type { Tenant } from '../../tenants/types/tenant'
import { savedPaymentDraft, type NewPayment } from '../types/payment-draft'
import PaymentForm from './payment-form'

type EditPaymentFormProps = {
  payment: LedgerEntry
  tenant: Tenant
  months: RentMonth[]
  balanceCents: number
  saving: boolean
  onSave: (payment: NewPayment) => void
}

export default function EditPaymentForm({
  payment,
  tenant,
  months,
  balanceCents,
  saving,
  onSave,
}: EditPaymentFormProps) {
  const [draft, setDraft] = useState(() => savedPaymentDraft(payment))
  const newCents = draft.amountCents ?? payment.amountCents

  return (
    <PaymentForm
      draft={draft}
      onChange={(changes) =>
        setDraft((current) => ({ ...current, ...changes }))
      }
      today={tenant.today}
      months={months}
      saving={saving}
      saveLabel="Save changes"
      onSave={onSave}
    >
      <BalanceEffect
        effect={changedBalance(
          tenant.name,
          balanceCents,
          balanceCents + payment.amountCents - newCents,
        )}
      />
    </PaymentForm>
  )
}
