import Card from '../../../components/ui/card'
import CardSection from '../../../components/ui/card-section'

type NotesSectionProps = {
  id: string
  value: string
  onChange: (value: string) => void
}

export default function NotesSection({
  id,
  value,
  onChange,
}: NotesSectionProps) {
  return (
    <CardSection level={3} id={id} title="Notes" hint="Optional">
      <Card>
        <textarea
          aria-labelledby={id}
          rows={3}
          maxLength={1000}
          placeholder="Anything worth remembering"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="placeholder:text-ink-muted/60 block w-full resize-none bg-transparent px-4 py-4 outline-none"
        />
      </Card>
    </CardSection>
  )
}
