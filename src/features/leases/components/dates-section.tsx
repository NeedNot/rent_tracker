import DateInput from '../../../components/ui/date-input'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import ClearDateButton from './clear-date-button'
import FieldLabel from './field-label'

export type LeaseDates = {
  firstDay: string
  lastDay: string
}

type DatesSectionProps = {
  id: string
  value: LeaseDates
  onChange: (changes: Partial<LeaseDates>) => void
  earliestDay?: string
  latestDay?: string
  startLabel?: string
  startNote?: string
  untilNote: string
  untilRequired?: boolean
}

export default function DatesSection({
  id,
  value,
  onChange,
  earliestDay,
  latestDay,
  startLabel = 'Start',
  startNote,
  untilNote,
  untilRequired = false,
}: DatesSectionProps) {
  return (
    <FormSection id={id} title="Dates">
      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel
          htmlFor={`${id}-first-day`}
          label={startLabel}
          note={startNote}
        />
        <DateInput
          id={`${id}-first-day`}
          required
          min={earliestDay}
          max={value.lastDay || latestDay}
          value={value.firstDay}
          onChange={(event) => onChange({ firstDay: event.target.value })}
        />
      </div>

      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel htmlFor={`${id}-last-day`} label="Until" note={untilNote} />
        {value.lastDay && !untilRequired && (
          <ClearDateButton
            label="Clear until date"
            onClear={() => onChange({ lastDay: '' })}
          />
        )}
        <DateInput
          id={`${id}-last-day`}
          required={untilRequired}
          min={value.firstDay || earliestDay}
          max={latestDay}
          value={value.lastDay}
          onChange={(event) => onChange({ lastDay: event.target.value })}
        />
      </div>
    </FormSection>
  )
}
