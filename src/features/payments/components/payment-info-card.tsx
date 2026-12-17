import {
  Banknote,
  Calendar,
  History,
  Receipt,
  StickyNote,
  User,
  type LucideIcon,
} from 'lucide-react'
import Item, { ItemGroup } from '../../../components/ui/item'
import { formatCents } from '../../../utils/currency'
import { formatDate, formatMonthDay } from '../../../utils/date'
import type { PaymentActor, PaymentDetail } from '../types/payment-detail'
import { paymentMethods, type PaymentMethod } from '../types/payment-method'

type PaymentInfoCardProps = {
  amountCents: number
  paidOn: string
  method: PaymentMethod | null
  note: string | null
  detail: PaymentDetail | null
}

const formatActor = ({ name, on }: PaymentActor) =>
  `${name} · ${formatMonthDay(on)}`

export default function PaymentInfoCard({
  amountCents,
  paidOn,
  method,
  note,
  detail,
}: PaymentInfoCardProps) {
  const methodLabel = paymentMethods.find((m) => m.value === method)?.label

  return (
    <ItemGroup render={<dl />} className="tabular-nums">
      <InfoRow
        icon={Banknote}
        label="Amount"
        value={formatCents(amountCents)}
      />
      <InfoRow icon={Calendar} label="Received" value={formatDate(paidOn)} />
      {methodLabel && (
        <InfoRow icon={Receipt} label="Method" value={methodLabel} />
      )}
      {note && <InfoRow icon={StickyNote} label="Note" value={note} />}
      {detail && (
        <InfoRow
          icon={User}
          label="Logged by"
          value={formatActor(detail.loggedBy)}
        />
      )}
      {detail?.editedBy && (
        <InfoRow
          icon={History}
          label="Edited by"
          value={formatActor(detail.editedBy)}
        />
      )}
    </ItemGroup>
  )
}

type InfoRowProps = {
  icon: LucideIcon
  label: string
  value: string
}

function InfoRow({ icon: Icon, label, value }: InfoRowProps) {
  return (
    <Item className="py-3.5">
      <Icon aria-hidden className="text-ink-muted size-5 shrink-0" />
      <dt className="shrink-0">{label}</dt>
      <dd className="text-ink-muted ml-auto truncate">{value}</dd>
    </Item>
  )
}
