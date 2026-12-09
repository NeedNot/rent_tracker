import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import SegmentedControl from '../../../components/ui/segmented-control'
import Stepper from '../../../components/ui/stepper'
import { formatCount } from '../../../utils/format-count'
import type { RulesDraft } from '../types/rules-draft'

type RulesSectionProps = {
  id: string
  title: string
  hint: string
  value: RulesDraft
  onChange: (value: RulesDraft) => void
}

const paymentOrderHints: Record<RulesDraft['paymentOrder'], string> = {
  rentFirst: 'Rent is paid before late fees and other charges.',
  oldestFirst: 'The oldest unpaid charge is paid first.',
}

const sanitizeLateFee = (input: string) => {
  const [whole = '', ...rest] = input.replace(/[^\d.]/g, '').split('.')
  return rest.length > 0 ? `${whole}.${rest.join('').slice(0, 2)}` : whole
}

export default function RulesSection({
  id,
  title,
  hint,
  value,
  onChange,
}: RulesSectionProps) {
  const update = (changes: Partial<RulesDraft>) =>
    onChange({ ...value, ...changes })

  return (
    <FormSection id={id} title={title} hint={hint}>
      <div className={`${formRowClassName} flex flex-col gap-3`}>
        <span className="text-ink-muted text-sm">Payments go to</span>
        <SegmentedControl
          label="Payments go to"
          value={value.paymentOrder}
          onChange={(paymentOrder) => update({ paymentOrder })}
          options={[
            { value: 'rentFirst', label: 'Rent first' },
            { value: 'oldestFirst', label: 'Oldest first' },
          ]}
        />
        <span className="text-ink-muted text-[13px]">
          {paymentOrderHints[value.paymentOrder]}
        </span>
      </div>

      <div className={`${formRowClassName} flex items-center gap-3`}>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-ink-muted text-sm">Grace period</span>
          <span className="text-ink-muted text-[13px]">
            Days after the due date
          </span>
        </span>
        <Stepper
          value={value.gracePeriodDays}
          onChange={(gracePeriodDays) => update({ gracePeriodDays })}
          min={0}
          format={(days) => formatCount(days, 'day')}
          decrementLabel="Fewer grace days"
          incrementLabel="More grace days"
        />
      </div>

      <div className={`${formRowClassName} flex items-center gap-3`}>
        <label
          htmlFor={`${id}-late-fee`}
          className="flex min-w-0 flex-1 flex-col gap-0.5"
        >
          <span className="text-ink-muted text-sm">Suggested late fee</span>
          <span className="text-ink-muted text-[13px]">
            Offered after the grace period
          </span>
        </label>
        <div className="border-line focus-within:border-brand flex h-12 w-40 shrink-0 items-center gap-1.5 rounded-xl border pr-3 pl-1.5">
          <SegmentedControl
            label="Late fee unit"
            size="sm"
            value={value.lateFeeUnit}
            onChange={(lateFeeUnit) => update({ lateFeeUnit, lateFee: '' })}
            options={[
              { value: 'cents', label: '$' },
              { value: 'basisPoints', label: '%' },
            ]}
          />
          <input
            id={`${id}-late-fee`}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={value.lateFee}
            onChange={(event) =>
              update({ lateFee: sanitizeLateFee(event.target.value) })
            }
            className="placeholder:text-ink-muted/70 w-full min-w-0 bg-transparent text-right font-semibold tabular-nums outline-none"
          />
        </div>
      </div>
    </FormSection>
  )
}
