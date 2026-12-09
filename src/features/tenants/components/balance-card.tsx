import { formatCents } from '../../../utils/currency'
import { tenantStatusStyles, type TenantStatus } from '../types/tenant-status'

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
    <section
      aria-label="Balance"
      className="rounded-hero bg-ink flex flex-col gap-3.5 p-5 text-white tabular-nums"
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
        <button
          type="button"
          onClick={onLogPayment}
          className="bg-brand-on-ink text-ink flex h-12 flex-1 items-center justify-center gap-2 rounded-full font-semibold transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Log payment
        </button>
        <button
          type="button"
          onClick={onAddCharge}
          className="h-12 rounded-full border border-white/25 px-5 font-semibold transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"
        >
          Add charge
        </button>
      </div>
    </section>
  )
}
