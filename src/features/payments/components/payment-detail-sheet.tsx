import { Ban, Pencil, Trash2 } from 'lucide-react'
import {
  BottomSheetPopup,
  BottomSheetRoot,
} from '../../../components/ui/bottom-sheet'
import Button from '../../../components/ui/button'
import { formatCents } from '../../../utils/currency'
import { formatMonthDay } from '../../../utils/date'
import { useLedger } from '../../ledger/api/get-ledger'
import { paymentDetailSheet, type PaymentRef } from '../sheets'
import type { PaymentDetail } from '../types/payment-detail'
import AppliedToSection from './applied-to-section'
import PaymentInfoCard from './payment-info-card'

export default function PaymentDetailSheet() {
  return (
    <BottomSheetRoot handle={paymentDetailSheet}>
      {({ payload }) => payload && <PaymentDetailPopup {...payload} />}
    </BottomSheetRoot>
  )
}

// reads the payment from the ledger cache so it stays current after an edit or refetch
function PaymentDetailPopup({ tenantId, paymentId }: PaymentRef) {
  const ledger = useLedger(tenantId)
  const payment = ledger.data?.rows.find(
    (row) => row.type === 'payment' && row.id === paymentId,
  )

  // placeholder until payments store authors and what they paid
  const detail = null as PaymentDetail | null

  if (!payment)
    return (
      <BottomSheetPopup title="Payment">
        <p className="text-ink-muted py-6">
          {ledger.isPending
            ? 'Loading…'
            : ledger.isError
              ? ledger.error.message
              : 'This payment no longer exists.'}
        </p>
      </BottomSheetPopup>
    )

  const isActive = payment.status === 'active'

  return (
    <BottomSheetPopup
      title="Payment"
      subtitle={`${formatCents(payment.amountCents)} · received ${formatMonthDay(payment.date)}`}
    >
      <div className="flex flex-col gap-6">
        <PaymentInfoCard
          amountCents={payment.amountCents}
          paidOn={payment.date}
          method={payment.method}
          note={payment.note}
          detail={detail}
        />
        {detail && detail.appliedTo.length > 0 && (
          <AppliedToSection charges={detail.appliedTo} />
        )}
        {/* each opens its own sheet from sheets.ts once that sheet exists */}
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" disabled>
            <Pencil aria-hidden />
            Edit
          </Button>
          {isActive && (
            <Button variant="outline" className="flex-1" disabled>
              <Ban aria-hidden />
              Mark bounced
            </Button>
          )}
        </div>
        {isActive && (
          <Button variant="dangerGhost" disabled>
            <Trash2 aria-hidden />
            Cancel payment
          </Button>
        )}
      </div>
    </BottomSheetPopup>
  )
}
