import { cn } from '../../lib/utils'
import FieldLayout, { type FieldLayoutProps } from './field-layout'
import HundredthsInput, { type HundredthsInputProps } from './hundredths-input'

type MoneyFieldProps = Omit<FieldLayoutProps, 'label'> &
  Pick<HundredthsInputProps, 'onValueChange' | 'inputRef'> & {
    /** Read by screen readers only: the sheet's title says what the amount is. */
    label: string
    valueCents: number | null
  }

const format: Intl.NumberFormatOptions = {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  trailingZeroDisplay: 'stripIfInteger',
}

// The large amount a sheet is about. Any other amount in a form is a CurrencyField.
export default function MoneyField({
  label,
  valueCents,
  onValueChange,
  hint,
  error,
  disabled,
  inputRef,
}: MoneyFieldProps) {
  return (
    <FieldLayout
      label={label}
      hideLabel
      hint={hint}
      error={error}
      disabled={disabled}
    >
      {/* a label, so tapping the $ starts typing. The hint sits right under the rule, without its usual 6px. */}
      <label className={cn((hint || error) && '-mb-1.5')}>
        <HundredthsInput
          value={valueCents}
          onValueChange={onValueChange}
          max={999_999_999}
          format={format}
          placeholder="0"
          inputRef={inputRef}
          className="h-10 gap-1.25"
          sign={
            <span
              aria-hidden
              className={cn(
                'type-title-md self-start',
                disabled && 'text-disabled',
              )}
            >
              $
            </span>
          }
          // 4px over the top of the frame, for a 44px tap target
          inputClassName="type-title-md placeholder:type-title-md -mt-1 h-11 self-start"
        />
      </label>
    </FieldLayout>
  )
}
