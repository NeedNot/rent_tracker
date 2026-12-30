import HundredthsField, { type HundredthsFieldProps } from './hundredths-field'

type CurrencyFieldProps = Omit<HundredthsFieldProps, 'value'> & {
  valueCents: number | null
}

const format: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
  trailingZeroDisplay: 'stripIfInteger',
}

export default function CurrencyField({
  valueCents,
  ...props
}: CurrencyFieldProps) {
  return (
    <HundredthsField
      value={valueCents}
      max={999_999_999}
      format={format}
      {...props}
    />
  )
}
