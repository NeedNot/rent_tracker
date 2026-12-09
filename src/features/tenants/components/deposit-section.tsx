import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import { sanitizeHundredths } from '../../../utils/hundredths'

type DepositSectionProps = {
  id: string
  value: string
  onChange: (value: string) => void
}

export default function DepositSection({
  id,
  value,
  onChange,
}: DepositSectionProps) {
  return (
    <FormSection id={id} title="Deposit" hint="Optional">
      <div className={`${formRowClassName} flex items-center gap-3`}>
        <label
          htmlFor={`${id}-amount`}
          className="text-ink-muted min-w-0 flex-1 text-sm"
        >
          Amount held
        </label>
        <div className="border-line focus-within:border-brand flex h-12 w-40 shrink-0 items-center gap-1.5 rounded-xl border px-3">
          <span aria-hidden className="text-ink-muted font-semibold">
            $
          </span>
          <input
            id={`${id}-amount`}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={value}
            onChange={(event) =>
              onChange(sanitizeHundredths(event.target.value))
            }
            className="placeholder:text-ink-muted/70 w-full min-w-0 bg-transparent text-right font-semibold tabular-nums outline-none"
          />
        </div>
      </div>
    </FormSection>
  )
}
