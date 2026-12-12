import { sanitizeHundredths } from '../../utils/hundredths'

type CurrencyInputProps = {
  id: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  size?: 'md' | 'sm'
}

const widths = { md: 'w-40', sm: 'w-30' }

export default function CurrencyInput({
  id,
  value,
  onChange,
  required,
  size = 'md',
}: CurrencyInputProps) {
  return (
    <div
      className={`border-line focus-within:border-brand flex h-12 shrink-0 items-center gap-1.5 rounded-xl border px-3 ${widths[size]}`}
    >
      <span aria-hidden className="text-ink-muted font-semibold">
        $
      </span>
      <input
        id={id}
        required={required}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={value}
        onChange={(event) => onChange(sanitizeHundredths(event.target.value))}
        className="placeholder:text-ink-muted/70 w-full min-w-0 bg-transparent text-right font-semibold tabular-nums outline-none"
      />
    </div>
  )
}
