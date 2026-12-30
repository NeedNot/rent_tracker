import { useState } from 'react'
import Sheet from '../../../components/ui/sheet'
import { useActionSheet } from '../../../hooks/use-action-sheet'
import { formatCents } from '../../../utils/currency'
import { formatMonthName } from '../../../utils/date'
import type { Outcome, Statement } from '../../ledger/types/statement'
import { balanceNow, balanceSubtitle } from '../../tenants/types/balance-words'
import { useCreateCharge } from '../api/create-charge'
import { deleteCharge } from '../api/delete-charge'
import type { NewCharge } from '../types/charge-draft'
import ChargeForm from './charge-form'

type AddChargeSheetProps = {
  statement: Statement
  // once it has slid away
  onClosed: (outcome?: Outcome) => void
}

export default function AddChargeSheet(props: AddChargeSheetProps) {
  // as it was before this charge, which changes it while the sheet is still there
  const [statement] = useState(props.statement)
  const { tenant, balanceCents } = statement
  const createCharge = useCreateCharge(tenant.id, {
    failure: {
      title: 'This charge wasn’t added',
      reassurance: 'Nothing changed on the statement.',
    },
  })
  const { sheet, close } = useActionSheet(
    createCharge.isPending,
    props.onClosed,
  )

  const save = (charge: NewCharge) => {
    const month = charge.type === 'lateFee' ? charge.forMonth : undefined
    const amount = formatCents(charge.amountCents)
    createCharge.mutate(charge, {
      onSuccess: ({ id }) =>
        close({
          text: month
            ? `${amount} late fee added for ${formatMonthName(month, tenant.today)}.`
            : `${amount} charge added. ${balanceNow(tenant.name, balanceCents + charge.amountCents)}`,
          undo: () => deleteCharge(id),
        }),
    })
  }

  return (
    <Sheet
      title="Add charge"
      description={balanceSubtitle(tenant.name, balanceCents)}
      {...sheet}
    >
      <ChargeForm
        statement={statement}
        saving={createCharge.isPending}
        onSave={save}
      />
    </Sheet>
  )
}
