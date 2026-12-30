import HundredthsField, { type HundredthsFieldProps } from './hundredths-field'

type PercentFieldProps = Omit<HundredthsFieldProps, 'value'> & {
  // 525 is 5.25%
  valueBasisPoints: number | null
}

const format: Intl.NumberFormatOptions = {
  style: 'unit',
  unit: 'percent',
  maximumFractionDigits: 2,
}

export default function PercentField({
  valueBasisPoints,
  ...props
}: PercentFieldProps) {
  return (
    <HundredthsField
      value={valueBasisPoints}
      max={10_000}
      format={format}
      {...props}
    />
  )
}
