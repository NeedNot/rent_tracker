import Field, {
  FieldGroup,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from '../../../components/ui/field'
import CardSection from '../../../components/ui/card-section'
import SegmentedControl from '../../../components/ui/segmented-control'
import Stepper from '../../../components/ui/stepper'
import { formatCount } from '../../../utils/format-count'
import { sanitizeHundredths } from '../../../utils/hundredths'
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
    <CardSection level={3} id={id} title={title} hint={hint}>
      <FieldGroup>
        <Field orientation="vertical">
          <FieldTitle>Payments go to</FieldTitle>
          <SegmentedControl
            label="Payments go to"
            value={value.paymentOrder}
            onChange={(paymentOrder) => update({ paymentOrder })}
            options={[
              { value: 'rentFirst', label: 'Rent first' },
              { value: 'oldestFirst', label: 'Oldest first' },
            ]}
          />
          <FieldDescription>
            {paymentOrderHints[value.paymentOrder]}
          </FieldDescription>
        </Field>

        <Field>
          <FieldContent>
            <FieldTitle>Grace period</FieldTitle>
            <FieldDescription>Days after the due date</FieldDescription>
          </FieldContent>
          <Stepper
            value={value.gracePeriodDays}
            onChange={(gracePeriodDays) => update({ gracePeriodDays })}
            min={0}
            format={(days) => formatCount(days, 'day')}
            decrementLabel="Fewer grace days"
            incrementLabel="More grace days"
          />
        </Field>

        <Field>
          <FieldContent>
            <FieldLabel htmlFor={`${id}-late-fee`}>
              Suggested late fee
            </FieldLabel>
            <FieldDescription>Offered after the grace period</FieldDescription>
          </FieldContent>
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
                update({ lateFee: sanitizeHundredths(event.target.value) })
              }
              className="placeholder:text-ink-muted/70 w-full min-w-0 bg-transparent text-right font-semibold tabular-nums outline-none"
            />
          </div>
        </Field>
      </FieldGroup>
    </CardSection>
  )
}
