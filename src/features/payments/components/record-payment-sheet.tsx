import { useState } from 'react'
import Sheet from '../../../components/ui/sheet'
import { useActionSheet } from '../../../hooks/use-action-sheet'
import { formatCents } from '../../../utils/currency'
import type { Outcome, Statement } from '../../ledger/types/statement'
import { balanceNow, balanceSubtitle } from '../../tenants/types/balance-words'
import { useCreatePayment } from '../api/create-payment'
import { deletePayment } from '../api/delete-payment'
import { shareOfMonth, type DaysLeft } from '../../leases/types/loose-ends'
import type { NewPayment } from '../types/payment-draft'
import { paymentWord } from '../types/payment-method'
import RecordPaymentForm from './record-payment-form'

type RecordPaymentSheetProps = {
  statement: Statement
  daysLeft?: DaysLeft
  // once it has slid away
  onClosed: (outcome?: Outcome) => void
}

export default function RecordPaymentSheet(props: RecordPaymentSheetProps) {
  // as it was before this payment, which changes it while the sheet is still there
  const [statement] = useState(props.statement)
  const { tenant, balanceCents } = statement
  const { daysLeft } = props
  const createPayment = useCreatePayment(tenant.id)
  const { sheet, close } = useActionSheet(
    createPayment.isPending,
    props.onClosed,
  )

  const save = (payment: NewPayment) =>
    createPayment.mutate(payment, {
      onSuccess: ({ id, amountCents }) =>
        close({
          text: `${formatCents(amountCents)} ${paymentWord(payment.method)} saved. ${balanceNow(tenant.name, balanceCents - amountCents)}`,
          undo: () => deletePayment(id),
        }),
    })

  return (
    <Sheet
      title="Record payment"
      description={
        daysLeft
          ? shareOfMonth(daysLeft)
          : balanceSubtitle(tenant.name, balanceCents)
      }
      {...sheet}
    >
      <RecordPaymentForm
        statement={statement}
        daysLeft={daysLeft}
        saving={createPayment.isPending}
        onSave={save}
        onCancel={() => close()}
      />
    </Sheet>
  )
}
