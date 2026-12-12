import { FieldGroup } from '../../../components/ui/field'
import DateRow from '../../../components/ui/date-row'
import TextareaRow from '../../../components/ui/textarea-row'

type DetailsSectionProps = {
  id: string
  paidOn: string
  onPaidOnChange: (paidOn: string) => void
  today: string
  note: string
  onNoteChange: (note: string) => void
}

export default function DetailsSection({
  id,
  paidOn,
  onPaidOnChange,
  today,
  note,
  onNoteChange,
}: DetailsSectionProps) {
  return (
    <FieldGroup>
      <DateRow
        id={`${id}-date`}
        label="Date"
        required
        max={today}
        value={paidOn}
        onChange={onPaidOnChange}
      />
      <TextareaRow
        id={`${id}-note`}
        label="Note"
        maxLength={256}
        placeholder="Check number, memo…"
        value={note}
        onChange={onNoteChange}
      />
    </FieldGroup>
  )
}
