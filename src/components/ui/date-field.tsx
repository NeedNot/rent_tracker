import type { Ref } from 'react'
import { Input } from '@base-ui/react/input'
import { CalendarBlankIcon } from '@phosphor-icons/react'
import { cn } from '../../lib/utils'
import { formatDate } from '../../utils/date'
import FieldFrame from './field-frame'
import FieldLayout, { type FieldLayoutProps } from './field-layout'

type DateFieldProps = FieldLayoutProps & {
  /** "2027-12-31", or null while it is empty or half typed. */
  value: string | null
  onValueChange: (value: string | null) => void
  /** What the device offers. Typing gets past it, so check the answer too. */
  min?: string
  max?: string
  placeholder?: string
  inputRef?: Ref<HTMLInputElement>
}

// The device's own date input. It shows its own text only while it has the focus,
// and the date the way the rest of the app writes it otherwise.
export default function DateField({
  label,
  hint,
  error,
  disabled,
  value,
  onValueChange,
  min,
  // keeps the year at four digits while typing
  max = '9999-12-31',
  placeholder,
  inputRef,
}: DateFieldProps) {
  return (
    <FieldLayout label={label} hint={hint} error={error} disabled={disabled}>
      <FieldFrame variant="line" className="group relative h-11">
        {/* pt-0.5 as in Picker */}
        <Input
          ref={inputRef}
          type="date"
          value={value ?? ''}
          onValueChange={(next) => onValueChange(next || null)}
          min={min}
          max={max}
          className="date-input type-body-strong h-full w-full min-w-0 cursor-pointer pt-0.5 disabled:cursor-auto"
        />
        <span
          aria-hidden
          className={cn(
            'in-data-disabled:text-disabled pointer-events-none absolute right-7 left-0 truncate pt-0.5 group-focus-within:invisible',
            value ? 'type-body-strong' : 'type-body text-secondary',
          )}
        >
          {value ? formatDate(value) : placeholder}
        </span>
        <CalendarBlankIcon
          aria-hidden
          weight="bold"
          size={20}
          className="text-primary pointer-events-none absolute right-0 in-data-disabled:opacity-40"
        />
      </FieldFrame>
    </FieldLayout>
  )
}
