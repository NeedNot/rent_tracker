import { Calendar, X } from 'lucide-react'
import { formatDate } from '../../utils/date'
import { formRowClassName } from './form-section'

type DateRowProps = {
  id: string
  label: string
  note?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  required?: boolean
  min?: string
  max?: string
  // swaps the calendar icon for an X that empties the date
  onClear?: () => void
}

const invalidClassName = 'group-has-[input:user-invalid]:text-danger'

export default function DateRow({
  id,
  label,
  note,
  value,
  onChange,
  placeholder = 'Not set',
  required,
  min,
  max,
  onClear,
}: DateRowProps) {
  return (
    <div
      className={`${formRowClassName} group has-focus-visible:outline-brand first:rounded-t-card last:rounded-b-card relative flex items-start gap-3 -outline-offset-2 has-focus-visible:outline-2`}
    >
      <label
        htmlFor={id}
        className="text-ink-muted w-24 shrink-0 pt-0.5 text-sm"
      >
        {label}
      </label>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        {value ? (
          <span className={`font-semibold tabular-nums ${invalidClassName}`}>
            {formatDate(value)}
          </span>
        ) : (
          <span className="text-ink-muted/60">{placeholder}</span>
        )}
        {note && (
          <span className={`text-ink-muted text-[13px] ${invalidClassName}`}>
            {note}
          </span>
        )}
      </span>
      <input
        id={id}
        type="date"
        required={required}
        min={min}
        max={max}
        value={value}
        onClick={(event) => event.currentTarget.showPicker()}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
      {value && onClear ? (
        <button
          type="button"
          aria-label={`Clear ${label.toLowerCase()}`}
          onClick={onClear}
          className="focus-visible:outline-brand relative -mx-2.5 -my-2 flex size-10 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 active:bg-black/5"
        >
          <X aria-hidden className="text-ink-muted size-5" />
        </button>
      ) : (
        <Calendar
          aria-hidden
          className={`text-ink-muted mt-0.5 size-5 shrink-0 ${invalidClassName}`}
        />
      )}
    </div>
  )
}
