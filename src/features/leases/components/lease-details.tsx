import type { Lease } from '../../../../worker/api/schemas/leases'
import type { TenantRules } from '../../../../worker/db/schema'
import ButtonLink from '../../../components/ui/button-link'
import DetailRow from '../../../components/ui/detail-row'
import RowList from '../../../components/ui/row-list'
import SectionHead from '../../../components/ui/section-head'
import { formatCents } from '../../../utils/currency'
import { lateFeeTerms, leaseTerm, rentTerms } from '../types/lease-details'

type LeaseDetailsProps = {
  lease: Pick<Lease, 'rentCents' | 'dueDay' | 'firstDay' | 'lastDay'>
  rules: TenantRules
  depositCents: number | null
  today: string
  // the page to change it on
  to: string
}

export default function LeaseDetails({
  lease,
  rules,
  depositCents,
  today,
  to,
}: LeaseDetailsProps) {
  return (
    <section className="flex flex-col gap-1">
      <SectionHead
        action={
          <ButtonLink to={to} variant="text" aria-label="Change rent and lease">
            Change
          </ButtonLink>
        }
      >
        Rent and lease
      </SectionHead>
      <RowList ruled render={<div />}>
        <DetailRow label="Rent" value={rentTerms(lease)} />
        <DetailRow label="Late fee" value={lateFeeTerms(rules)} />
        <DetailRow label="Lease" value={leaseTerm(lease, today)} />
        <DetailRow
          label="Deposit held"
          value={depositCents ? formatCents(depositCents) : 'None'}
        />
      </RowList>
    </section>
  )
}
