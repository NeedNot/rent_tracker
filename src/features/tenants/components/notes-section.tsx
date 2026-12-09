import FormSection from '../../../components/ui/form-section'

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
    <FormSection id={id} title="Notes" hint="Optional">
      <textarea
        aria-labelledby={id}
        rows={3}
        maxLength={1000}
        placeholder="Anything worth remembering"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="placeholder:text-ink-muted/60 block w-full resize-none bg-transparent px-4 py-4 outline-none"
      />
    </FormSection>
  )
}
