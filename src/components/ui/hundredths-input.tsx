import { NumberField } from '@base-ui/react/number-field'
import type { ReactNode, Ref } from 'react'
import { cn } from '../../lib/utils'
import FieldFrame from './field-frame'
import { fieldInput } from './field-styles'

export type HundredthsInputProps = {
  value: number | null
  onValueChange: (hundredths: number | null) => void
  max: number
  format: Intl.NumberFormatOptions
  placeholder?: string
  inputRef?: Ref<HTMLInputElement>
  /** Height, place and gap of the frame. */
  className?: string
  /** Goes before the number, over the same rule. */
  sign?: ReactNode
  /** Type and height of the text. */
  inputClassName?: string
}

const digits = (text: string) => text.replace(/[$%,\s]/g, '')

const steppingKeys = ['ArrowUp', 'ArrowDown', 'Home', 'End']

// A number with at most two decimals, held in hundredths: dollars as cents, percent as basis points.
// Goes inside a FieldLayout.
export default function HundredthsInput({
  value,
  onValueChange,
  max,
  format,
  placeholder,
  inputRef,
  className,
  sign,
  inputClassName,
}: HundredthsInputProps) {
  // an allowed number, or the start of one
  const isAllowed = (text: string) =>
    /^\d*(\.\d{0,2})?$/.test(digits(text)) &&
    Math.round(Number(`0${digits(text)}`) * 100) <= max

  // Base UI refuses "$1,200" when the format has no $, so onChange takes the sign out
  const showsSign = format.style !== undefined

  return (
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
      render={<FieldFrame variant="line" className={className} />}
    >
      {sign}
      <NumberField.Input
        ref={inputRef}
        placeholder={placeholder}
        inputMode="decimal"
        className={cn(fieldInput, inputClassName)}
        onChange={(event) => {
          const input = event.currentTarget
          const text = showsSign
            ? input.value
            : input.value.replace(/[$%\s]/g, '')
          // only when it differs, because this moves the cursor to the end
          if (text !== input.value) input.value = text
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
          } else if (!showsSign) {
            // the browser pastes it, so it goes through onChange
            event.preventBaseUIHandler()
          }
        }}
        onKeyDown={(event) => {
          // these move the cursor instead of changing the number
          if (steppingKeys.includes(event.key)) event.preventBaseUIHandler()
        }}
      />
    </NumberField.Root>
  )
}
