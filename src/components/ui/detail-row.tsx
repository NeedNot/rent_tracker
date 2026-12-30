import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import Row from './row'

const tones = {
  plain: 'type-body-strong text-right',
  link: 'type-body-link text-right',
  // for a text of a few lines: under its label, over the full width
  long: 'type-body whitespace-pre-line',
}

type DetailRowProps = Omit<
  ComponentProps<typeof Row>,
  'children' | 'className' | 'pressable'
> & {
  label: string
  value: string
  tone?: keyof typeof tones
}

// The link tone is a button unless `render` makes it a link
export default function DetailRow({
  label,
  value,
  tone = 'plain',
  render,
  ...props
}: DetailRowProps) {
  const pressable = tone === 'link'

  return (
    <Row
      pressable={pressable}
      render={render ?? (pressable ? <button type="button" /> : undefined)}
      {...props}
      className={cn(
        'min-h-13 gap-x-4 gap-y-1 pt-3 pb-2.75',
        tone === 'long' ? 'flex-col items-start' : 'justify-between',
      )}
    >
      <span className="text-secondary shrink-0">{label}</span>
      <span className={cn('min-w-0 wrap-anywhere', tones[tone])}>{value}</span>
    </Row>
  )
}
