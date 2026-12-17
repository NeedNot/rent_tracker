import CardSection from '../../../components/ui/card-section'
import { ItemGroup } from '../../../components/ui/item'
import LedgerRow from '../../ledger/components/ledger-row'
import {
  appliedChargeDescription,
  type AppliedCharge,
} from '../types/payment-detail'

type AppliedToSectionProps = {
  charges: AppliedCharge[]
}

export default function AppliedToSection({ charges }: AppliedToSectionProps) {
  return (
    <CardSection title="Applied to" level={3}>
      <ItemGroup render={<ul />}>
        {charges.map((applied) => (
          <LedgerRow
            key={`${applied.charge.type}-${applied.charge.id ?? applied.charge.date}`}
            // shows what this payment put toward the charge and what is still owed on it
            row={{
              ...applied.charge,
              amountCents: applied.appliedCents,
              balanceAfterCents: applied.remainingCents,
            }}
            description={appliedChargeDescription(applied)}
          />
        ))}
      </ItemGroup>
    </CardSection>
  )
}
