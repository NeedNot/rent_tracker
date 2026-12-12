import CurrencyInput from '../../../components/ui/currency-input'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'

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
        <CurrencyInput id={`${id}-amount`} value={value} onChange={onChange} />
      </div>
    </FormSection>
  )
}
