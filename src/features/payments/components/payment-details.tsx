import DetailRow from '../../../components/ui/detail-row'
import LinkRow from '../../../components/ui/link-row'
import RowList from '../../../components/ui/row-list'
import { formatCents } from '../../../utils/currency'
import { actorDetail, type PaymentLog } from '../types/payment-log'

type PaymentDetailsProps = {
  word: 'payment' | 'credit'
  // where the money went
  parts: { label: string; amountCents: number }[]
  log: PaymentLog | undefined
  note: string | null
  today: string
  onEdit: () => void
  onCancel: () => void
}

export default function PaymentDetails({
  word,
  parts,
  log,
  note,
  today,
  onEdit,
  onCancel,
}: PaymentDetailsProps) {
  return (
    <RowList ruled render={<div />}>
      {parts.map(({ label, amountCents }, i) => (
        <DetailRow key={i} label={label} value={formatCents(amountCents)} />
      ))}
      {log && <DetailRow {...actorDetail('Added', log.added, today)} />}
      {note && <DetailRow label="Note" value={note} tone="long" />}
      <LinkRow label={`Edit ${word}`} onClick={onEdit} />
      <LinkRow label={`Cancel ${word}`} tone="danger" onClick={onCancel} />
    </RowList>
  )
}
