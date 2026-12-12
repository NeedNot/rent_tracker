import type { ReactNode } from 'react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import CurrencyInput from '../../../components/ui/currency-input'
import Field, {
  FieldGroup,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from '../../../components/ui/field'
import CardSection from '../../../components/ui/card-section'
import Stepper from '../../../components/ui/stepper'
import { formatCents } from '../../../utils/currency'
import { toHundredths } from '../../../utils/hundredths'
import { ordinal } from '../../../utils/ordinal'
import type { LeaseDraft } from '../types/lease-draft'

type RentSectionProps = {
  id: string
  value: LeaseDraft
  onChange: (value: LeaseDraft) => void
  lease: Lease | null
}

export default function RentSection({
  id,
  value,
  onChange,
  lease,
}: RentSectionProps) {
  const update = (changes: Partial<LeaseDraft>) =>
    onChange({ ...value, ...changes })

  return (
    <CardSection level={3} id={id} title="Rent">
      <FieldGroup>
        <Field>
          <FieldContent>
            <FieldLabel htmlFor={`${id}-amount`}>Monthly rent</FieldLabel>
            {lease &&
              value.rent !== '' &&
              toHundredths(value.rent) !== lease.rentCents && (
                <PreviousValue>{formatCents(lease.rentCents)}</PreviousValue>
              )}
          </FieldContent>
          <CurrencyInput
            id={`${id}-amount`}
            required
            value={value.rent}
            onChange={(rent) => update({ rent })}
          />
        </Field>

        <Field>
          <FieldContent>
            <FieldTitle>Due day</FieldTitle>
            {lease && value.dueDay !== lease.dueDay ? (
              <PreviousValue>the {ordinal(lease.dueDay)}</PreviousValue>
            ) : (
              <FieldDescription>Day of the month</FieldDescription>
            )}
          </FieldContent>
          <Stepper
            value={value.dueDay}
            onChange={(dueDay) => update({ dueDay })}
            min={1}
            max={31}
            format={ordinal}
            decrementLabel="Earlier due day"
            incrementLabel="Later due day"
          />
        </Field>
      </FieldGroup>
    </CardSection>
  )
}

function PreviousValue({ children }: { children: ReactNode }) {
  return (
    <span className="text-brand text-[13px] font-medium">Was {children}</span>
  )
}
