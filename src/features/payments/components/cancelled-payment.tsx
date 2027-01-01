import Button from '../../../components/ui/button'
import DetailRow from '../../../components/ui/detail-row'
import RowList from '../../../components/ui/row-list'
import { reasonLabel, type CancelReason } from '../types/cancel-reason'
import { actorDetail, type PaymentLog } from '../types/payment-log'

type CancelledPaymentProps = {
  word: 'payment' | 'credit'
  // undefined when it isn't known
  reason: CancelReason | undefined
  log: PaymentLog | undefined
  today: string
  saving: boolean
  onRestore: () => void
}

export default function CancelledPayment({
  word,
  reason,
  log,
  today,
  saving,
  onRestore,
}: CancelledPaymentProps) {
  return (
    <>
      <RowList ruled render={<div />}>
        {reason && <DetailRow label="Why" value={reasonLabel(reason)} />}
        {log?.cancelled && (
          <DetailRow {...actorDetail('Cancelled', log.cancelled, today)} />
        )}
        {log && <DetailRow {...actorDetail('Added', log.added, today)} />}
      </RowList>
      <Button loading={saving} onClick={onRestore}>
        Restore {word}
      </Button>
    </>
  )
}
