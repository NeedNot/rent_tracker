import { useState } from 'react'
import { formatCentsAmount } from '../../utils/currency'
import { sanitizeHundredths, toHundredths } from '../../utils/hundredths'
import Card from './card'

type AmountFieldProps = {
  id: string
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
}

export default function AmountField({
  id,
  label,
  hint,
  value,
  onChange,
}: AmountFieldProps) {
  const [isEditing, setIsEditing] = useState(false)
  const display =
    isEditing || !value ? value : formatCentsAmount(toHundredths(value))

  return (
    <Card
      variant="hero"
      className="group flex flex-col items-center gap-2 px-4 pt-5 pb-4"
    >
      <label htmlFor={id} className="text-ink-muted text-[13px] font-medium">
        {label}
      </label>
      <div className="border-line focus-within:border-brand group-has-[input:user-invalid]:border-danger font-display flex w-full items-baseline justify-center gap-1 border-b-2 pb-1.5 font-semibold tabular-nums">
        <span aria-hidden className="text-ink-muted text-[32px]">
          $
        </span>
        <span
          className={`inline-grid min-w-0 tracking-[-1px] ${display.length > 9 ? 'text-4xl' : 'text-[44px] leading-12'}`}
        >
          <span
            aria-hidden
            className="invisible col-start-1 row-start-1 whitespace-pre"
          >
            {display || '0.00'}
          </span>
          <input
            id={id}
            required
            pattern=".*[1-9].*"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            aria-describedby={hint ? `${id}-hint` : undefined}
            value={display}
            onFocus={() => setIsEditing(true)}
            onBlur={() => setIsEditing(false)}
            onChange={(event) =>
              onChange(sanitizeHundredths(event.target.value))
            }
            className="placeholder:text-ink-muted/60 col-start-1 row-start-1 w-0 min-w-full bg-transparent outline-none"
          />
        </span>
      </div>
      {hint && (
        <span
          id={`${id}-hint`}
          className="text-ink-muted group-has-[input:user-invalid]:text-danger text-[13px]"
        >
          {hint}
        </span>
      )}
    </Card>
  )
}
