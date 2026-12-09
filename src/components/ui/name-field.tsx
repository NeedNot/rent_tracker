type NameFieldProps = {
  id: string
  maxLength: number
  placeholder: string
  value: string
  onChange: (value: string) => void
}

export default function NameField({
  id,
  maxLength,
  placeholder,
  value,
  onChange,
}: NameFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-ink-muted px-1 text-sm font-medium">
        Name
      </label>
      <input
        id={id}
        required
        maxLength={maxLength}
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="border-line bg-surface placeholder:text-ink-muted/60 focus:border-brand h-14 rounded-2xl border px-4 text-lg font-semibold outline-none"
      />
    </div>
  )
}
