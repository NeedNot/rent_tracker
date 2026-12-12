import DateRow from '../../../components/ui/date-row'
import CardSection from '../../../components/ui/card-section'
import { FieldGroup } from '../../../components/ui/field'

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
    <CardSection level={3} id={id} title="Dates">
      <FieldGroup>
        <DateRow
          id={`${id}-first-day`}
          label={startLabel}
          description={startNote}
          required
          min={earliestDay}
          max={value.lastDay || latestDay}
          value={value.firstDay}
          onChange={(firstDay) => onChange({ firstDay })}
        />
        <DateRow
          id={`${id}-last-day`}
          label="Until"
          description={untilNote ?? ongoingNote}
          placeholder={untilNote ? 'Not set' : 'Ongoing'}
          required={untilRequired}
          min={value.firstDay || earliestDay}
          max={latestDay}
          value={value.lastDay}
          onChange={(lastDay) => onChange({ lastDay })}
          onClear={untilRequired ? undefined : () => onChange({ lastDay: '' })}
        />
      </FieldGroup>
    </CardSection>
  )
}
