import CurrencyInput from '../../../components/ui/currency-input'
import Field, {
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '../../../components/ui/field'
import SwitchRow from '../../../components/ui/switch-row'
import { formatCents } from '../../../utils/currency'
import { toHundredths } from '../../../utils/hundredths'

type LateFeeSectionProps = {
  id: string
  month: string
  gracePeriodDays: number
  enabled: boolean
  onEnabledChange: (enabled: boolean) => void
  fee: string
  onFeeChange: (fee: string) => void
}

export default function LateFeeSection({
  id,
  month,
  gracePeriodDays,
  enabled,
  onEnabledChange,
  fee,
  onFeeChange,
}: LateFeeSectionProps) {
  const lateness =
    gracePeriodDays > 0
      ? `past the ${gracePeriodDays}-day grace period`
      : 'past due'

  return (
    <FieldGroup>
      <SwitchRow
        label={`Also add ${month} late fee`}
        description={
          enabled
            ? `Rent is ${lateness}`
            : `${formatCents(toHundredths(fee))} · rent is ${lateness}`
        }
        checked={enabled}
        onCheckedChange={onEnabledChange}
      />
      {enabled && (
        <Field>
          <FieldContent>
            <FieldLabel htmlFor={`${id}-amount`}>Fee amount</FieldLabel>
            <FieldDescription>Saved as a separate charge</FieldDescription>
          </FieldContent>
          <CurrencyInput
            id={`${id}-amount`}
            size="sm"
            required
            value={fee}
            onChange={onFeeChange}
          />
        </Field>
      )}
    </FieldGroup>
  )
}
