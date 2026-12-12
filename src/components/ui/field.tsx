import type { ComponentProps, ReactNode } from 'react'
import Card from './card'
import usePart, { type PartProps } from './use-part'

const alignments = { center: 'items-center', start: 'items-start' }

type FieldProps = PartProps & {
  orientation?: 'horizontal' | 'vertical'
  // only applies to horizontal fields
  align?: keyof typeof alignments
}

export default function Field({
  orientation = 'horizontal',
  align = 'center',
  ...props
}: FieldProps) {
  const layout = orientation === 'vertical' ? 'flex-col' : alignments[align]
  return usePart(props, `flex gap-3 px-4 py-4 ${layout}`)
}

export function FieldGroup({ children }: { children: ReactNode }) {
  return <Card className="divide-line-subtle divide-y">{children}</Card>
}

// a span so it stays valid inside a label-wrapped field
export function FieldContent({ children }: { children: ReactNode }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</span>
  )
}

const labelClassName = 'text-ink-muted text-sm'

export function FieldLabel({
  className = '',
  ...props
}: ComponentProps<'label'>) {
  return <label className={`${labelClassName} ${className}`} {...props} />
}

// a label for controls that can't take one, like a stepper
export function FieldTitle({
  className = '',
  ...props
}: ComponentProps<'span'>) {
  return <span className={`${labelClassName} ${className}`} {...props} />
}

export function FieldDescription({
  className = '',
  ...props
}: ComponentProps<'span'>) {
  return (
    <span className={`text-ink-muted text-[13px] ${className}`} {...props} />
  )
}
