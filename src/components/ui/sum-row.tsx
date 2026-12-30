import type { ComponentProps } from 'react'
import { cn } from '../../lib/utils'
import Row from './row'

const tones = {
  plain: '',
  in: 'text-payment',
  late: 'text-late',
  total: '',
}

type SumRowProps = Omit<
  ComponentProps<typeof Row>,
  'children' | 'className' | 'pressable'
> & {
  label: string
  note?: string
  amount: string
  tone?: keyof typeof tones
}

export default function SumRow({
  label,
  note,
  amount,
  tone = 'plain',
  ...props
}: SumRowProps) {
  return (
    <Row
      {...props}
      className={cn(
        'gap-3',
        // the padding makes room for the rule, so both kinds are 42px
        tone === 'total'
          ? 'border-strong border-t-2 border-b-0 pt-2 pb-2.5'
          : 'pt-2.5 pb-2.25',
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-px wrap-anywhere">
        <span className={cn(tone === 'total' && 'type-body-strong')}>
          {label}
        </span>
        {note && <span className="type-caption text-secondary">{note}</span>}
      </span>
      <span className={cn('type-body-strong whitespace-nowrap', tones[tone])}>
        {amount}
      </span>
    </Row>
  )
}
