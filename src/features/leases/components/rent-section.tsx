import type { Lease } from '../../../../worker/api/schemas/leases'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import Stepper from '../../../components/ui/stepper'
import { formatCents } from '../../../utils/currency'
import { sanitizeHundredths, toHundredths } from '../../../utils/hundredths'
import { ordinal } from '../../../utils/ordinal'
import type { LeaseDraft } from '../types/lease-draft'
import FieldLabel from './field-label'

type RentSectionProps = {
  id: string
  value: LeaseDraft
  onChange: (value: LeaseDraft) => void
  current: Lease | null
}

export default function RentSection({
  id,
  value,
  onChange,
  current,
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
            current &&
            value.rent &&
            toHundredths(value.rent) !== current.rentCents
              ? formatCents(current.rentCents)
              : undefined
          }
        />
        <div className="border-line focus-within:border-brand flex h-12 w-40 shrink-0 items-center gap-1.5 rounded-xl border px-3">
          <span aria-hidden className="text-ink-muted font-semibold">
            $
          </span>
          <input
            id={`${id}-amount`}
            required
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={value.rent}
            onChange={(event) =>
              update({ rent: sanitizeHundredths(event.target.value) })
            }
            className="placeholder:text-ink-muted/70 w-full min-w-0 bg-transparent text-right font-semibold tabular-nums outline-none"
          />
        </div>
      </div>

      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel
          label="Due day"
          note="Day of the month"
          previous={
            current && value.dueDay !== current.dueDay
              ? `the ${ordinal(current.dueDay)}`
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
