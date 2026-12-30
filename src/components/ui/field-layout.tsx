import { Field } from '@base-ui/react/field'
import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

export type FieldLayoutProps = {
  label: string
  hint?: string
  /** Replaces the hint and marks the field as invalid. */
  error?: string
  disabled?: boolean
}

type Props = FieldLayoutProps & {
  /** False when the control is a button, like a Select trigger: pressing the label then focuses it without opening it. */
  nativeLabel?: boolean
  /** The FieldFrame with its control. */
  children: ReactNode
}

// Label, control and hint, one row each. Side by side in "grid grid-cols-2 gap-x-4"
// fields share these rows, so their rules line up when a label wraps. A gap between
// the grid's rows would open up inside the fields, so space a column with flex.
export default function FieldLayout({
  label,
  hint,
  error,
  disabled,
  nativeLabel = true,
  children,
}: Props) {
  return (
    <Field.Root
      invalid={Boolean(error)}
      disabled={disabled}
      className="row-span-3 grid w-full min-w-0 grid-cols-[minmax(0,1fr)] grid-rows-subgrid content-start gap-y-0"
    >
      <Field.Label
        nativeLabel={nativeLabel}
        render={nativeLabel ? undefined : <div />}
        className={cn(
          'type-caption self-end wrap-break-word',
          error ? 'text-danger' : 'text-secondary',
        )}
      >
        {label}
      </Field.Label>
      {children}
      {error ? (
        <Field.Error
          match
          className="type-caption-strong text-danger pt-1.5 wrap-break-word"
        >
          {error}
        </Field.Error>
      ) : (
        hint && (
          <Field.Description className="type-caption text-secondary pt-1.5 wrap-break-word">
            {hint}
          </Field.Description>
        )
      )}
    </Field.Root>
  )
}
