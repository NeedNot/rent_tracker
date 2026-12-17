import { ChevronDown } from 'lucide-react'
import Field, { FieldLabel } from './field'

type SelectRowProps<T extends string> = {
  id: string
  label: string
  value: T
  onChange: (value: T) => void
  options: readonly { value: T; label: string }[]
}

export default function SelectRow<T extends string>({
  id,
  label,
  value,
  onChange,
  options,
}: SelectRowProps<T>) {
  return (
    <Field className="has-focus-visible:outline-brand first:rounded-t-card last:rounded-b-card -outline-offset-2 has-focus-visible:outline-2">
      <FieldLabel htmlFor={id} className="w-24 shrink-0">
        {label}
      </FieldLabel>
      <span className="grid min-w-0 flex-1 items-center">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value as T)}
          className="col-start-1 row-start-1 min-w-0 cursor-pointer appearance-none bg-transparent pr-7 font-semibold outline-none"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="text-ink-muted pointer-events-none col-start-1 row-start-1 size-5 justify-self-end"
        />
      </span>
    </Field>
  )
}
