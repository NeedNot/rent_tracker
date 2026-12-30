import type { Lease } from '../../../../worker/api/schemas/leases'
import Button from '../../../components/ui/button'
import RecentLedger from '../../ledger/components/recent-ledger'
import RentCalendar from '../../ledger/components/rent-calendar'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import type { RentHistory } from '../../ledger/types/rent-history'
import LeaseDetails from '../../leases/components/lease-details'
import { leaseToShow } from '../../leases/types/lease-details'
import { balanceSentence, openChargeName } from '../types/balance'
import { isBehind } from '../types/tenant-status'
import type { Tenant } from '../types/tenant'
import type { TenantSheet } from '../types/tenant-sheet'
import ContactDetails from './contact-details'
import TenantBalance from './tenant-balance'
import TenantNote from './tenant-note'

type TenantStatementProps = {
  tenant: Tenant
  groupName: string
  balanceCents: number
  // rent is past its days of grace
  isLate: boolean
  // oldest first
  rows: LedgerEntry[]
  history: RentHistory
  leases: Lease[]
  onOpen: (sheet: TenantSheet) => void
}

export default function TenantStatement({
  tenant,
  groupName,
  balanceCents,
  isLate,
  rows,
  history,
  leases,
  onOpen,
}: TenantStatementProps) {
  const { id, name, unit, email, phone, note, rules, depositCents, today } =
    tenant
  const { months, openCharges } = history
  const lease = leaseToShow(leases, today)
  const thisMonth = months.find(({ month }) => today.startsWith(month))
  const paidCents = thisMonth?.paidCents ?? 0

  return (
    <div className="flex flex-col gap-4.5">
      <TenantBalance
        name={name}
        unit={unit}
        groupName={groupName}
        balanceCents={balanceCents}
        late={isBehind({ paidCents, balanceCents, isLate })}
        sentence={balanceSentence({
          balanceCents,
          rows,
          months,
          hasRent: Boolean(lease),
          today,
        })}
        lines={openCharges.map((charge) => ({
          label: openChargeName(charge, openCharges, today),
          amountCents: charge.owedCents,
        }))}
      >
        {!lease ? (
          <Button onClick={() => onOpen({ name: 'setUpRent' })}>
            Set up rent
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <Button onClick={() => onOpen({ name: 'recordPayment' })}>
              Record payment
            </Button>
            {balanceCents < 0 ? (
              <Button
                variant="secondary"
                onClick={() => onOpen({ name: 'refundCredit' })}
              >
                Refund credit
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => onOpen({ name: 'addCharge' })}
              >
                Add charge
              </Button>
            )}
          </div>
        )}
      </TenantBalance>
      {months.length > 0 && (
        <div className="pt-2">
          <RentCalendar
            rentMonths={months}
            today={today}
            onShowPayments={(month) => onOpen({ name: 'month', month })}
          />
        </div>
      )}
      {rows.length > 0 && (
        <div className="pt-2">
          <RecentLedger
            rows={rows}
            today={today}
            to={`/tenants/${id}/ledger`}
            onOpenEntry={({ id, date }) => onOpen({ name: 'entry', id, date })}
          />
        </div>
      )}
      <ContactDetails
        name={name}
        email={email}
        phone={phone}
        onEdit={() => onOpen({ name: 'editContact' })}
      />
      <TenantNote tenantId={id} note={note} />
      {lease && (
        <div className="pt-1">
          <LeaseDetails
            lease={lease}
            rules={rules}
            depositCents={depositCents}
            today={today}
            to={`/tenants/${id}/rent`}
          />
        </div>
      )}
    </div>
  )
}
