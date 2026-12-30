import Button from '../../../components/ui/button'
import ButtonLink from '../../../components/ui/button-link'
import SectionHead from '../../../components/ui/section-head'
import LedgerList from '../../ledger/components/ledger-list'
import RentCalendar from '../../ledger/components/rent-calendar'
import type { Statement } from '../../ledger/types/statement'
import type { StatementSheet } from '../../ledger/types/statement-sheet'
import LeaseDetails from '../../leases/components/lease-details'
import { leaseToShow } from '../../leases/types/lease-details'
import { balanceSentence, chargeName } from '../types/balance'
import { isBehind } from '../types/tenant-status'
import ContactDetails from './contact-details'
import TenantBalance from './tenant-balance'
import TenantNote from './tenant-note'

type TenantStatementProps = {
  statement: Statement
  onOpen: (sheet: StatementSheet) => void
}

export default function TenantStatement({
  statement,
  onOpen,
}: TenantStatementProps) {
  const { tenant, groupName, balanceCents, isLate, rows, months, leases } =
    statement
  const { openCharges } = statement
  const { id, name, unit, email, phone, note, rules, depositCents, today } =
    tenant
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
          label: chargeName(charge, openCharges, today),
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
            <Button
              variant="secondary"
              onClick={() => onOpen({ name: 'addCharge' })}
            >
              Add charge
            </Button>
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
        <section className="flex flex-col gap-2 pt-2">
          <SectionHead>Ledger</SectionHead>
          <LedgerList
            statement={statement}
            count={8}
            more={
              <ButtonLink
                to={`/tenants/${id}/ledger`}
                variant="link"
                className="mx-auto"
              >
                Show earlier entries
              </ButtonLink>
            }
            onOpenPayment={(id) => onOpen({ name: 'payment', id })}
          />
        </section>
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
