import type { Ledger } from '../../../../worker/api/schemas/ledger'
import { BottomSheetTrigger } from '../../../components/ui/bottom-sheet'
import LedgerRow from '../../ledger/components/ledger-row'
import { paymentDetailSheet } from '../sheets'

type PaymentRowProps = {
  tenantId: string
  paymentId: string
  row: Ledger
}

export default function PaymentRow({
  tenantId,
  paymentId,
  row,
}: PaymentRowProps) {
  return (
    <LedgerRow
      row={row}
      trigger={
        <BottomSheetTrigger
          handle={paymentDetailSheet}
          payload={{ tenantId, paymentId }}
        />
      }
    />
  )
}
