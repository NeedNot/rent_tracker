import { NumberField } from '@base-ui/react/number-field'
import type { Ref } from 'react'
import FieldFrame from './field-frame'
import FieldLayout, { type FieldLayoutProps } from './field-layout'
import { fieldInput } from './field-styles'

export type HundredthsFieldProps = FieldLayoutProps & {
  value: number | null
  onValueChange: (hundredths: number | null) => void
  placeholder?: string
  inputRef?: Ref<HTMLInputElement>
}

const digits = (text: string) => text.replace(/[$%,\s]/g, '')

const steppingKeys = ['ArrowUp', 'ArrowDown', 'Home', 'End']

// A number with at most two decimals, held in hundredths: dollars as cents, percent as basis points.
export default function HundredthsField({
  label,
  hint,
  error,
  disabled,
  value,
  onValueChange,
  max,
  format,
  placeholder,
  inputRef,
}: HundredthsFieldProps & {
  max: number
  format: Intl.NumberFormatOptions
}) {
  // an allowed number, or the start of one
  const isAllowed = (text: string) =>
    /^\d*(\.\d{0,2})?$/.test(digits(text)) &&
    Math.round(Number(`0${digits(text)}`) * 100) <= max

  return (
    <FieldLayout label={label} hint={hint} error={error} disabled={disabled}>
      <NumberField.Root
        value={value === null ? null : value / 100}
        onValueChange={(number) =>
          // 19.99 * 100 is 1998.9999999999998
          onValueChange(number === null ? null : Math.round(number * 100))
        }
        min={0}
        // the default step of 1 makes browsers refuse to submit cents
        step="any"
        locale="en-US"
        format={format}
        render={<FieldFrame variant="line" className="h-11" />}
      >
        <NumberField.Input
          ref={inputRef}
          placeholder={placeholder}
          inputMode="decimal"
          className={fieldInput}
          onChange={(event) => {
            const text = event.currentTarget.value
            if (!isAllowed(text)) event.preventBaseUIHandler()
            // Base UI keeps the last number when only "$" or "." is left
            else if (!/\d/.test(text)) onValueChange(null)
          }}
          onPaste={(event) => {
            const { value, selectionStart, selectionEnd } = event.currentTarget
            const text =
              value.slice(0, selectionStart ?? 0) +
              event.clipboardData.getData('text/plain') +
              value.slice(selectionEnd ?? value.length)
            if (!isAllowed(text)) {
              event.preventDefault()
              event.preventBaseUIHandler()
            }
          }}
          onKeyDown={(event) => {
            // these move the cursor instead of changing the number
            if (steppingKeys.includes(event.key)) event.preventBaseUIHandler()
          }}
        />
      </NumberField.Root>
    </FieldLayout>
  )
}
