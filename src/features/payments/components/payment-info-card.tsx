import {
  Banknote,
  Calendar,
  CircleDot,
  History,
  Receipt,
  StickyNote,
  User,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { LedgerEntry } from '../../../../worker/api/schemas/ledger'
import Badge from '../../../components/ui/badge'
import Item, { ItemGroup } from '../../../components/ui/item'
import { formatCents } from '../../../utils/currency'
import { formatDate, formatMonthDay } from '../../../utils/date'
import { voidStyles } from '../../ledger/types/void-styles'
import type { PaymentActor, PaymentDetail } from '../types/payment-detail'
import { paymentMethods, type PaymentMethod } from '../types/payment-method'

type PaymentInfoCardProps = {
  amountCents: number
  paidOn: string
  method: PaymentMethod | null
  note: string | null
  status: LedgerEntry['status']
  detail: PaymentDetail | null
}

const formatActor = ({ name, on }: PaymentActor) =>
  `${name} · ${formatMonthDay(on)}`

export default function PaymentInfoCard({
  amountCents,
  paidOn,
  method,
  note,
  status,
  detail,
}: PaymentInfoCardProps) {
  const methodLabel = paymentMethods.find((m) => m.value === method)?.label
  const voided = status === 'active' ? null : voidStyles[status]

  return (
    <ItemGroup render={<dl />} className="tabular-nums">
      {voided && (
        <InfoRow
          icon={CircleDot}
          label="Status"
          value={
            <Badge variant={voided.badge}>
              <voided.icon aria-hidden />
              {voided.label}
            </Badge>
          }
        />
      )}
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
  value: ReactNode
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
