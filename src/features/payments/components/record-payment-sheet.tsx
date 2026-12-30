import { useState } from 'react'
import Sheet from '../../../components/ui/sheet'
import { useActionSheet } from '../../../hooks/use-action-sheet'
import { formatCents } from '../../../utils/currency'
import type { Outcome, Statement } from '../../ledger/types/statement'
import { balanceNow, balanceSubtitle } from '../../tenants/types/balance-words'
import { useCreatePayment } from '../api/create-payment'
import { deletePayment } from '../api/delete-payment'
import type { NewPayment } from '../types/payment-draft'
import RecordPaymentForm from './record-payment-form'

type RecordPaymentSheetProps = {
  statement: Statement
  // once it has slid away
  onClosed: (outcome?: Outcome) => void
}

export default function RecordPaymentSheet(props: RecordPaymentSheetProps) {
  // as it was before this payment, which changes it while the sheet is still there
  const [statement] = useState(props.statement)
  const { tenant, balanceCents } = statement
  const createPayment = useCreatePayment(tenant.id)
  const { sheet, close } = useActionSheet(
    createPayment.isPending,
    props.onClosed,
  )

  const save = (payment: NewPayment) =>
    createPayment.mutate(payment, {
      onSuccess: ({ id, amountCents }) =>
        close({
          text: `${formatCents(amountCents)} payment saved. ${balanceNow(tenant.name, balanceCents - amountCents)}`,
          undo: () => deletePayment(id),
        }),
    })

  return (
    <Sheet
      title="Record payment"
      description={balanceSubtitle(tenant.name, balanceCents)}
      {...sheet}
    >
      <RecordPaymentForm
        statement={statement}
        saving={createPayment.isPending}
        onSave={save}
        onCancel={() => close()}
      />
    </Sheet>
  )
}
