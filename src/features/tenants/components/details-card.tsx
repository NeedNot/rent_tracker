import { Pencil } from 'lucide-react'
import type { TenantRules } from '../../../../worker/db/schema'
import CardSection, {
  CardActionButton,
} from '../../../components/ui/card-section'
import { formatCents } from '../../../utils/currency'
import { formatCount } from '../../../utils/format-count'
import { fromHundredths } from '../../../utils/hundredths'

type DetailsCardProps = {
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
  depositCents,
  rules,
  notes,
  onEdit,
}: DetailsCardProps) {
  return (
    <CardSection
      title="Details"
      actions={
        <CardActionButton
          icon={Pencil}
          label="Edit"
          ariaLabel="Edit details"
          onClick={onEdit}
        />
      }
    >
      <dl className="rounded-card border-line bg-surface divide-line-subtle divide-y overflow-hidden border tabular-nums">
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
    </CardSection>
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
