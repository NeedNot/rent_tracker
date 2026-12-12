import { Pencil } from 'lucide-react'
import type { TenantRules } from '../../../../worker/db/schema'
import CardSection, {
  CardActionButton,
} from '../../../components/ui/card-section'
import { formatCents } from '../../../utils/currency'
import { formatCount } from '../../../utils/format-count'
import { fromHundredths } from '../../../utils/hundredths'
import Item, {
  ItemContent,
  ItemGroup,
  ItemLabel,
  ItemTitle,
} from '../../../components/ui/item'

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
      <ItemGroup render={<dl />} className="tabular-nums">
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
        <Item>
          <ItemContent>
            <ItemLabel render={<dt />}>Notes</ItemLabel>
            <dd
              className={`whitespace-pre-line ${notes ? '' : 'text-ink-muted'}`}
            >
              {notes || 'No notes yet.'}
            </dd>
          </ItemContent>
        </Item>
      </ItemGroup>
    </CardSection>
  )
}

function DetailRow({ label, value }: { label: string; value: string | null }) {
  return (
    <Item className="justify-between">
      <ItemLabel render={<dt />}>{label}</ItemLabel>
      <ItemTitle
        render={<dd />}
        className={value === null ? 'text-ink-muted' : ''}
      >
        {value ?? 'Not set'}
      </ItemTitle>
    </Item>
  )
}
