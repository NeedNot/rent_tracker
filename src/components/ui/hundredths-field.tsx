import FieldLayout, { type FieldLayoutProps } from './field-layout'
import HundredthsInput, { type HundredthsInputProps } from './hundredths-input'

export type HundredthsFieldProps = FieldLayoutProps &
  Pick<
    HundredthsInputProps,
    'value' | 'onValueChange' | 'placeholder' | 'inputRef'
  >

export default function HundredthsField({
  label,
  hint,
  error,
  disabled,
  ...input
}: HundredthsFieldProps & Pick<HundredthsInputProps, 'max' | 'format'>) {
  return (
    <FieldLayout label={label} hint={hint} error={error} disabled={disabled}>
      <HundredthsInput className="h-11" {...input} />
    </FieldLayout>
  )
}
