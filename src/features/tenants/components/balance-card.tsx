import { Plus } from 'lucide-react'
import { formatCents } from '../../../utils/currency'
import { tenantStatusStyles, type TenantStatus } from '../types/tenant-status'
import Button from '../../../components/ui/button'
import Card from '../../../components/ui/card'

type BalanceCardProps = {
  status: TenantStatus
  balanceCents: number
  rentCents: number
  lateFeeCents: number
  onLogPayment?: () => void
  onAddCharge?: () => void
}

export default function BalanceCard({
  status,
  balanceCents,
  rentCents,
  lateFeeCents,
  onLogPayment,
  onAddCharge,
}: BalanceCardProps) {
  const label =
    balanceCents > 0 ? 'Owes' : balanceCents < 0 ? 'Credit' : 'Balance'

  return (
    <Card
      render={<section />}
      variant="heroInk"
      aria-label="Balance"
      className="flex flex-col gap-3.5 p-5 tabular-nums"
    >
      <div className="flex items-center gap-3.5">
        <span className="text-on-ink-muted text-[13px] font-medium">
          {label}
        </span>
        <span
          className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold ${tenantStatusStyles[status].tile}`}
        >
          {tenantStatusStyles[status].label}
        </span>
      </div>
      <span className="font-display text-[44px] leading-12 font-semibold tracking-[-1px]">
        {formatCents(Math.abs(balanceCents))}
      </span>
      {balanceCents > 0 && (
        <dl className="flex gap-5 text-[13px]">
          <div className="flex gap-1.5">
            <dt className="text-on-ink-muted">Rent</dt>
            <dd className="font-semibold">{formatCents(rentCents)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt className="text-on-ink-muted">Late fees</dt>
            <dd className="font-semibold">{formatCents(lateFeeCents)}</dd>
          </div>
        </dl>
      )}
      <div className="mt-1 flex gap-2.5">
        <Button variant="onInk" className="flex-1" onClick={onLogPayment}>
          <Plus aria-hidden className="size-5" strokeWidth={2.4} />
          Log payment
        </Button>
        <Button variant="onInkOutline" onClick={onAddCharge}>
          Add charge
        </Button>
      </div>
    </Card>
  )
}
