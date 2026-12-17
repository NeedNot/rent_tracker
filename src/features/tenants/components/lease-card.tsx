import { Pencil, Plus, RefreshCw } from 'lucide-react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import CardSection, {
  CardActionButton,
  CardActionLink,
} from '../../../components/ui/card-section'
import { formatCents } from '../../../utils/currency'
import { formatDate } from '../../../utils/date'
import { ordinal } from '../../../utils/ordinal'
import Card, { CardContent } from '../../../components/ui/card'

type LeaseCardProps = {
  lease: Lease | null
  nextLease: Lease | null
  manageTo?: string
  onAdd: () => void
  onChange?: () => void
  // the newest lease has an end date, so a change can only follow it
  renews?: boolean
}

export default function LeaseCard({
  lease,
  nextLease,
  manageTo,
  onAdd,
  onChange,
  renews = false,
}: LeaseCardProps) {
  const hasLease = Boolean(lease || nextLease)

  return (
    <CardSection
      title="Lease"
      actions={
        <>
          {manageTo && (
            <CardActionLink
              to={manageTo}
              label="Manage"
              ariaLabel="Manage leases"
            />
          )}
          {hasLease && onChange && (
            <CardActionButton
              icon={renews ? RefreshCw : Pencil}
              label={renews ? 'Renew' : 'Change'}
              ariaLabel={renews ? 'Renew lease' : 'Change lease'}
              onClick={onChange}
            />
          )}
          {!hasLease && (
            <CardActionButton
              icon={Plus}
              label="Add"
              ariaLabel="Add lease"
              onClick={onAdd}
            />
          )}
        </>
      }
    >
      <Card>
        <CardContent className="flex flex-col gap-3 tabular-nums">
          {lease ? (
            <>
              <div className="flex flex-col gap-1">
                <span className="text-ink-muted text-[13px] font-medium">
                  Current rent
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-[32px] leading-9 font-semibold tracking-[-0.5px]">
                    {formatCents(lease.rentCents)}
                  </span>
                  <span className="text-ink-muted text-sm">/ month</span>
                </div>
                {nextLease && <UpcomingLease lease={nextLease} />}
              </div>
              <dl className="border-line-subtle flex justify-between gap-3 border-t pt-3">
                <LeaseStat label="Due" value={`The ${ordinal(lease.dueDay)}`} />
                <LeaseStat label="Since" value={formatDate(lease.firstDay)} />
                <LeaseStat
                  label="Until"
                  value={lease.lastDay ? formatDate(lease.lastDay) : 'Ongoing'}
                />
              </dl>
            </>
          ) : (
            <>
              <p className="text-ink-muted">No current lease.</p>
              {nextLease && <UpcomingLease lease={nextLease} />}
            </>
          )}
        </CardContent>
      </Card>
    </CardSection>
  )
}

function UpcomingLease({ lease }: { lease: Lease }) {
  return (
    <p className="text-ink-muted text-sm">
      New rent{' '}
      <span className="text-ink font-semibold">
        {formatCents(lease.rentCents)}
      </span>{' '}
      from {formatDate(lease.firstDay)}
    </p>
  )
}

function LeaseStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-ink-muted text-xs">{label}</dt>
      <dd className="font-semibold whitespace-nowrap">{value}</dd>
    </div>
  )
}
