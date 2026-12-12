type FieldLabelProps = {
  htmlFor?: string
  label: string
  note?: string
  previous?: string
}

export default function FieldLabel({
  htmlFor,
  label,
  note,
  previous,
}: FieldLabelProps) {
  const Element = htmlFor ? 'label' : 'span'
  return (
    <Element htmlFor={htmlFor} className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="text-ink-muted text-sm">{label}</span>
      {previous ? (
        <span className="text-brand text-[13px] font-medium">
          Was {previous}
        </span>
      ) : (
        note && <span className="text-ink-muted text-[13px]">{note}</span>
      )}
    </Element>
  )
}
