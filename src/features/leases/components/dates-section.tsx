import DateRow from '../../../components/ui/date-row'
import FormSection from '../../../components/ui/form-section'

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
  // without one, an empty until date means the lease is ongoing
  untilNote?: string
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
  const ongoingNote = value.lastDay
    ? 'Clear it to keep the lease ongoing'
    : 'Pick a date to end the lease'

  return (
    <FormSection id={id} title="Dates">
      <DateRow
        id={`${id}-first-day`}
        label={startLabel}
        note={startNote}
        required
        min={earliestDay}
        max={value.lastDay || latestDay}
        value={value.firstDay}
        onChange={(firstDay) => onChange({ firstDay })}
      />
      <DateRow
        id={`${id}-last-day`}
        label="Until"
        note={untilNote ?? ongoingNote}
        placeholder={untilNote ? 'Not set' : 'Ongoing'}
        required={untilRequired}
        min={value.firstDay || earliestDay}
        max={latestDay}
        value={value.lastDay}
        onChange={(lastDay) => onChange({ lastDay })}
        onClear={untilRequired ? undefined : () => onChange({ lastDay: '' })}
      />
    </FormSection>
  )
}
