import { Field } from '@base-ui/react/field'
import FieldFrame from './field-frame'

type NoteFieldProps = {
  /** Read by screen readers only: a heading on the screen shows it. */
  label: string
  value: string
  onValueChange: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  maxLength?: number
  error?: string
  disabled?: boolean
}

export default function NoteField({
  label,
  value,
  onValueChange,
  onBlur,
  placeholder = 'Add a note',
  maxLength,
  error,
  disabled,
}: NoteFieldProps) {
  return (
    <Field.Root
      invalid={Boolean(error)}
      disabled={disabled}
      className="w-full min-w-0"
    >
      <Field.Label className="sr-only">{label}</Field.Label>
      <FieldFrame variant="box" className="min-h-24 items-stretch">
        <Field.Control
          render={<textarea />}
          value={value}
          onValueChange={onValueChange}
          onBlur={onBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          // 2px less below, for the frame's rule
          className="type-body placeholder:text-secondary disabled:text-disabled field-sizing-content w-full min-w-0 resize-none bg-transparent px-4 pt-3.5 pb-3 wrap-break-word placeholder:opacity-100"
        />
      </FieldFrame>
      {error && (
        <Field.Error
          match
          className="type-caption-strong text-danger pt-1.5 wrap-break-word"
        >
          {error}
        </Field.Error>
      )}
    </Field.Root>
  )
}
