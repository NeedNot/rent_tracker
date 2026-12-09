import { Pencil } from 'lucide-react'
import { useId } from 'react'
import type { TenantRules } from '../../../../worker/db/schema'
import { formatCents } from '../../../utils/currency'
import { formatDate } from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import { fromHundredths } from '../../../utils/hundredths'

type DetailsCardProps = {
  movedIn: string | null
  moveOut: string | null
  depositCents: number | null
  rules: TenantRules
  notes: string | null
  onEdit: () => void
}

const paymentOrderLabels: Record<TenantRules['paymentOrder'], string> = {
  rentFirst: 'Rent first',
  oldestFirst: 'Oldest first',
}

const formatLateFee = ({ lateFeeUnit, lateFeeAmount }: TenantRules) =>
  lateFeeUnit === 'cents'
    ? formatCents(lateFeeAmount)
    : `${fromHundredths(lateFeeAmount)}%`

export default function DetailsCard({
  movedIn,
  moveOut,
  depositCents,
  rules,
  notes,
  onEdit,
}: DetailsCardProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <h2
          id={titleId}
          className="text-ink-muted text-xs font-semibold tracking-[0.8px] uppercase"
        >
          Details
        </h2>
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit details"
          className="text-brand focus-visible:outline-brand -my-2 -mr-2 flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold focus-visible:outline-2 active:bg-black/5"
        >
          <Pencil aria-hidden className="size-4" strokeWidth={2.2} />
          Edit
        </button>
      </div>
      <dl className="rounded-card border-line bg-surface divide-line-subtle divide-y overflow-hidden border tabular-nums">
        <DetailRow label="Moved in" value={movedIn && formatDate(movedIn)} />
        <DetailRow label="Move-out" value={moveOut && formatDate(moveOut)} />
        <DetailRow
          label="Deposit"
          value={depositCents === null ? null : formatCents(depositCents)}
        />
        <DetailRow
          label="Payments go to"
          value={paymentOrderLabels[rules.paymentOrder]}
        />
        <DetailRow
          label="Grace period"
          value={formatCount(rules.gracePeriodDays, 'day')}
        />
        <DetailRow label="Late fee" value={formatLateFee(rules)} />
        <div className="flex flex-col gap-0.5 px-4 py-3">
          <dt className="text-ink-muted text-sm">Notes</dt>
          <dd
            className={`whitespace-pre-line ${notes ? '' : 'text-ink-muted'}`}
          >
            {notes || 'No notes yet.'}
          </dd>
        </div>
      </dl>
    </section>
  )
}

function DetailRow({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <dt className="text-ink-muted text-sm">{label}</dt>
      <dd
        className={`truncate font-semibold ${value === null ? 'text-ink-muted' : ''}`}
      >
        {value ?? 'Not set'}
      </dd>
    </div>
  )
}
