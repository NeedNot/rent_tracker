import { Ban, Pencil, Trash2 } from 'lucide-react'
import type { Ledger } from '../../../../worker/api/schemas/ledger'
import BottomSheet from '../../../components/ui/bottom-sheet'
import Button from '../../../components/ui/button'
import { formatCents } from '../../../utils/currency'
import { formatMonthDay } from '../../../utils/date'
import type { PaymentDetail } from '../types/payment-detail'
import AppliedToSection from './applied-to-section'
import PaymentInfoCard from './payment-info-card'

type PaymentDetailSheetProps = {
  payment: Ledger
  detail: PaymentDetail | null
  open: boolean
  onOpenChange: (open: boolean) => void
  // each action stays disabled until its handler is passed
  onEdit?: () => void
  onMarkBounced?: () => void
  onCancel?: () => void
}

export default function PaymentDetailSheet({
  payment,
  detail,
  open,
  onOpenChange,
  onEdit,
  onMarkBounced,
  onCancel,
}: PaymentDetailSheetProps) {
  const isActive = payment.status === 'active'

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Payment"
      subtitle={`${formatCents(payment.amountCents)} · received ${formatMonthDay(payment.date)}`}
    >
      <div className="flex flex-col gap-6">
        <PaymentInfoCard
          amountCents={payment.amountCents}
          paidOn={payment.date}
          note={payment.note}
          detail={detail}
        />
        {detail && detail.appliedTo.length > 0 && (
          <AppliedToSection charges={detail.appliedTo} />
        )}
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            disabled={!onEdit}
            onClick={onEdit}
          >
            <Pencil aria-hidden />
            Edit
          </Button>
          {isActive && (
            <Button
              variant="outline"
              className="flex-1"
              disabled={!onMarkBounced}
              onClick={onMarkBounced}
            >
              <Ban aria-hidden />
              Mark bounced
            </Button>
          )}
        </div>
        {isActive && (
          <Button variant="dangerGhost" disabled={!onCancel} onClick={onCancel}>
            <Trash2 aria-hidden />
            Cancel payment
          </Button>
        )}
      </div>
    </BottomSheet>
  )
}
