import { formRowClassName } from './form-section'

type TextareaRowProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  maxLength?: number
}

// the count appears once this few characters are left (200 of 256)
const countRemaining = 56

const textClassName = 'col-start-1 row-start-1 break-words whitespace-pre-wrap'

export default function TextareaRow({
  id,
  label,
  value,
  onChange,
  placeholder,
  maxLength,
}: TextareaRowProps) {
  const showCount =
    maxLength !== undefined && value.length >= maxLength - countRemaining

  return (
    <div className={`${formRowClassName} flex items-start gap-3`}>
      <label
        htmlFor={id}
        className="text-ink-muted w-24 shrink-0 pt-0.5 text-sm"
      >
        {label}
      </label>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {/* the hidden copy sizes the grid cell, so the textarea grows with its text */}
        <div className="grid">
          <span aria-hidden className={`invisible ${textClassName}`}>
            {value}{' '}
          </span>
          <textarea
            id={id}
            rows={1}
            maxLength={maxLength}
            autoComplete="off"
            placeholder={placeholder}
            aria-describedby={showCount ? `${id}-count` : undefined}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={`placeholder:text-ink-muted/60 min-w-0 resize-none overflow-hidden bg-transparent outline-none ${textClassName}`}
          />
        </div>
        {showCount && (
          <span
            id={`${id}-count`}
            className="text-ink-muted self-end text-[13px] tabular-nums"
          >
            {value.length} / {maxLength}
          </span>
        )}
      </div>
    </div>
  )
}
