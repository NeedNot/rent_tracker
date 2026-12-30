import { Input } from '@base-ui/react/input'
import type { Ref } from 'react'
import FieldFrame from './field-frame'
import FieldLayout, { type FieldLayoutProps } from './field-layout'
import { fieldInput } from './field-styles'

type InputAttributes = Omit<
  Input.Props,
  | keyof FieldLayoutProps
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'ref'
  | 'render'
  | 'className'
  | 'style'
  | 'children'
>

type FieldProps = FieldLayoutProps &
  InputAttributes & {
    value: string
    onValueChange: (value: string) => void
    inputRef?: Ref<HTMLInputElement>
  }

export default function Field({
  label,
  hint,
  error,
  disabled,
  inputRef,
  ...input
}: FieldProps) {
  return (
    <FieldLayout label={label} hint={hint} error={error} disabled={disabled}>
      <FieldFrame variant="line" className="h-11">
        <Input ref={inputRef} className={fieldInput} {...input} />
      </FieldFrame>
    </FieldLayout>
  )
}
