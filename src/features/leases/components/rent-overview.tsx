import ButtonLink from '../../../components/ui/button-link'
import RowList from '../../../components/ui/row-list'
import SectionHead from '../../../components/ui/section-head'
import SumRow from '../../../components/ui/sum-row'
import { formatCents } from '../../../utils/currency'
import type { Statement } from '../../ledger/types/statement'
import TenantAmount from '../../tenants/components/tenant-amount'
import { leaseTimeline } from '../types/lease-timeline'
import { leaseSentence, rentOverview } from '../types/rent-overview'
import LeaseTimeline from './lease-timeline'
import RentNotSetUp from './rent-not-set-up'

type RentOverviewProps = {
  statement: Statement
  onSetUpRent: () => void
}

export default function RentOverview({
  statement: { tenant, groupName, leases },
  onSetUpRent,
}: RentOverviewProps) {
  const { id, name, unit, rules, today } = tenant
  const editPath = `/tenants/${id}/rent/edit`
  const overview = rentOverview(leases, today, editPath)
  if (!overview)
    return (
      <RentNotSetUp
        tenant={`${name}, ${unit} at ${groupName}`}
        onSetUp={onSetUpRent}
      />
    )
  const { lease, coming, changeRent, second } = overview

  return (
    <div className="flex flex-col gap-5">
      <TenantAmount
        name={name}
        unit={unit}
        groupName={groupName}
        amount={formatCents(lease.rentCents)}
        suffix="a month"
        sentence={leaseSentence(lease, rules.gracePeriodDays, today)}
      />
      {coming.length > 0 && (
        <RowList ruled>
          {coming.map(({ id, ...row }) => (
            <SumRow key={id} render={<li />} {...row} />
          ))}
        </RowList>
      )}
      <div className="grid grid-cols-2 gap-2.5">
        <ButtonLink to={changeRent} preventScrollReset>
          Change rent
        </ButtonLink>
        <ButtonLink to={second.to} preventScrollReset variant="secondary">
          {second.label}
        </ButtonLink>
      </div>
      <section className="flex flex-col gap-1 pt-1.5">
        <SectionHead>Every lease</SectionHead>
        <div className="border-strong border-t-2 pt-4">
          <LeaseTimeline items={leaseTimeline(leases, today, editPath)} />
        </div>
      </section>
    </div>
  )
}
