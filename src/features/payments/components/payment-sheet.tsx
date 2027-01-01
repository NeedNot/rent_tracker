import { useState } from 'react'
import Sheet from '../../../components/ui/sheet'
import { formatCents } from '../../../utils/currency'
import { formatDay } from '../../../utils/date'
import type { Outcome, Statement } from '../../ledger/types/statement'
import {
  usePaymentActions,
  type SavedPayment,
} from '../api/use-payment-actions'
import { paidBy, paymentWord } from '../types/payment-method'
import { paymentParts } from '../types/payment-parts'
import CancelPaymentForm from './cancel-payment-form'
import CancelledPayment from './cancelled-payment'
import EditPaymentForm from './edit-payment-form'
import PaymentDetails from './payment-details'

type PaymentSheetProps = {
  payment: SavedPayment
  statement: Statement
  // once it has slid away
  onClosed: (outcome?: Outcome) => void
}

// A payment on the ledger and what can be done with it. One sheet that changes, so
// Edit and Cancel don't slide in over it.
export default function PaymentSheet({
  onClosed,
  ...props
}: PaymentSheetProps) {
  // as they were before a change, which shows while the sheet is still there
  const [{ payment, statement }] = useState(props)
  const [action, setAction] = useState<'edit' | 'cancel'>()
  const { amountCents, status, note } = payment
  const { tenant, balanceCents, months, paidCharges, paymentLogs } = statement
  const { today } = tenant
  const log = paymentLogs[payment.id]
  const day = formatDay(payment.date, today)
  const amount = formatCents(amountCents)
  const word = paymentWord(payment.method)
  const isCredit = word === 'credit'
  const name = `${amount} ${isCredit ? word : paidBy[payment.method ?? 'other'] || word}`

  const { sheet, close, saving, edit, cancel, restore } = usePaymentActions(
    payment,
    statement,
    onClosed,
  )

  if (status !== 'active') {
    const reason = status === 'bounced' ? status : log?.cancelled?.reason
    return (
      <Sheet
        title={`${name}, cancelled`}
        description={`${tenant.name}, ${day}`}
        {...sheet}
      >
        <CancelledPayment
          reason={reason}
          log={log}
          word={word}
          today={today}
          saving={saving}
          onRestore={() => restore(reason ?? 'other')}
        />
      </Sheet>
    )
  }

  if (action === 'edit')
    return (
      <Sheet
        title={`Edit ${word}`}
        description={`${isCredit ? 'Dated' : 'Received'} ${day}. Was ${amount}`}
        {...sheet}
      >
        <EditPaymentForm
          payment={payment}
          tenant={tenant}
          months={months}
          balanceCents={balanceCents}
          saving={saving}
          onSave={edit}
        />
      </Sheet>
    )

  if (action === 'cancel')
    return (
      <Sheet title={`Cancel this ${word}?`} {...sheet}>
        <CancelPaymentForm
          word={word}
          balanceCents={balanceCents}
          balanceAfterCents={balanceCents + amountCents}
          saving={saving}
          onCancel={cancel}
          onKeep={() => close()}
        />
      </Sheet>
    )

  return (
    <Sheet
      title={name}
      description={`${tenant.name}, ${isCredit ? day : `received ${day}`}`}
      {...sheet}
    >
      <PaymentDetails
        word={word}
        parts={paymentParts(amountCents, paidCharges[payment.id] ?? [], today)}
        log={log}
        note={note}
        today={today}
        onEdit={() => setAction('edit')}
        onCancel={() => setAction('cancel')}
      />
    </Sheet>
  )
}
