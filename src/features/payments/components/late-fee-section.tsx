import CurrencyInput from '../../../components/ui/currency-input'
import Card from '../../../components/ui/card'
import FieldLabel from '../../../components/ui/field-label'
import { formRowClassName } from '../../../components/ui/form-section'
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
    <Card>
      <SwitchRow
        label={`Also add ${month} late fee`}
        note={
          enabled
            ? `Rent is ${lateness}`
            : `${formatCents(toHundredths(fee))} · rent is ${lateness}`
        }
        checked={enabled}
        onCheckedChange={onEnabledChange}
      />
      {enabled && (
        <div className={`${formRowClassName} flex items-center gap-3`}>
          <FieldLabel
            htmlFor={`${id}-amount`}
            label="Fee amount"
            note="Saved as a separate charge"
          />
          <CurrencyInput
            id={`${id}-amount`}
            size="sm"
            required
            value={fee}
            onChange={onFeeChange}
          />
        </div>
      )}
    </Card>
  )
}
