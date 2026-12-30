import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import Row from './row'

const tones = {
  plain: 'type-body-strong',
  link: 'type-body-link',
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
      className="min-h-13 justify-between gap-4 pt-3 pb-2.75"
    >
      <span className="text-secondary shrink-0">{label}</span>
      <span className={cn('min-w-0 text-right wrap-anywhere', tones[tone])}>
        {value}
      </span>
    </Row>
  )
}
