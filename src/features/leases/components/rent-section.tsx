import type { Lease } from '../../../../worker/api/schemas/leases'
import CurrencyInput from '../../../components/ui/currency-input'
import FieldLabel from '../../../components/ui/field-label'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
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
    <FormSection id={id} title="Rent">
      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel
          htmlFor={`${id}-amount`}
          label="Monthly rent"
          previous={
            lease && value.rent && toHundredths(value.rent) !== lease.rentCents
              ? formatCents(lease.rentCents)
              : undefined
          }
        />
        <CurrencyInput
          id={`${id}-amount`}
          required
          value={value.rent}
          onChange={(rent) => update({ rent })}
        />
      </div>

      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel
          label="Due day"
          note="Day of the month"
          previous={
            lease && value.dueDay !== lease.dueDay
              ? `the ${ordinal(lease.dueDay)}`
              : undefined
          }
        />
        <Stepper
          value={value.dueDay}
          onChange={(dueDay) => update({ dueDay })}
          min={1}
          max={31}
          format={ordinal}
          decrementLabel="Earlier due day"
          incrementLabel="Later due day"
        />
      </div>
    </FormSection>
  )
}
