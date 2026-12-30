import { CaretRightIcon } from '@phosphor-icons/react'
import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import Row from './row'

type LinkRowProps = Omit<
  ComponentProps<typeof Row>,
  'children' | 'className' | 'pressable'
> & {
  label: string
  note?: string
  value?: string
  tone?: 'plain' | 'danger'
}

// A button unless `render` makes it a link: render={<Link to="…" />}
export default function LinkRow({
  label,
  note,
  value,
  tone = 'plain',
  render = <button type="button" />,
  ...props
}: LinkRowProps) {
  return (
    <Row
      pressable
      render={render}
      {...props}
      className="min-h-14.5 gap-3 pt-2.5 pb-2.25"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-px wrap-anywhere">
        <span
          className={cn('type-body-strong', tone === 'danger' && 'text-danger')}
        >
          {label}
        </span>
        {note && <span className="type-caption text-secondary">{note}</span>}
      </span>
      {value && (
        <span className="text-secondary max-w-1/2 text-right wrap-break-word">
          {value}
        </span>
      )}
      {tone === 'plain' && (
        <CaretRightIcon weight="bold" size={20} className="shrink-0" />
      )}
    </Row>
  )
}
