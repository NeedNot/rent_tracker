import { Search } from 'lucide-react'

type SearchFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
}

export default function SearchField({
  label,
  value,
  onChange,
}: SearchFieldProps) {
  return (
    <label className="border-line bg-surface focus-within:outline-brand flex h-12 items-center gap-3 rounded-full border px-4 focus-within:outline-2 focus-within:outline-offset-2">
      <Search
        aria-hidden
        className="text-ink-muted size-5 shrink-0"
        strokeWidth={2.2}
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="placeholder:text-ink-muted min-w-0 flex-1 bg-transparent outline-none"
      />
    </label>
  )
}
