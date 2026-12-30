import {
  CheckCircleIcon,
  CircleHalfIcon,
  CircleIcon,
  ClockIcon,
  MinusCircleIcon,
  WarningCircleIcon,
  XCircleIcon,
} from '@phosphor-icons/react'
import { cn } from '../../lib/utils'

const MARKS = {
  paid: { Icon: CheckCircleIcon, weight: 'fill', className: 'text-primary' },
  // rotated so it fills from the bottom
  part: {
    Icon: CircleHalfIcon,
    weight: 'fill',
    className: 'text-primary rotate-90',
  },
  late: { Icon: WarningCircleIcon, weight: 'fill', className: 'text-late' },
  due: { Icon: ClockIcon, weight: 'bold', className: 'text-primary' },
  upcoming: { Icon: CircleIcon, weight: 'bold', className: 'text-secondary' },
  bounced: { Icon: XCircleIcon, weight: 'fill', className: 'text-late' },
  none: { Icon: MinusCircleIcon, weight: 'bold', className: 'text-primary' },
} as const

type StatusMarkProps = {
  status: keyof typeof MARKS
  // in the color of the text around it, for a mark on black or in gray
  plain?: boolean
}

export default function StatusMark({ status, plain }: StatusMarkProps) {
  const { Icon, weight, className } = MARKS[status]
  return (
    <Icon
      aria-hidden
      size={16}
      weight={weight}
      className={cn('shrink-0', className, plain && 'text-current')}
    />
  )
}
