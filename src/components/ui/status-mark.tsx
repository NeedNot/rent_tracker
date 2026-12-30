import {
  CheckCircleIcon,
  CircleHalfIcon,
  ClockIcon,
  MinusCircleIcon,
  WarningCircleIcon,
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
  none: { Icon: MinusCircleIcon, weight: 'bold', className: 'text-primary' },
} as const

type StatusMarkProps = {
  status: keyof typeof MARKS
}

export default function StatusMark({ status }: StatusMarkProps) {
  const { Icon, weight, className } = MARKS[status]
  return (
    <Icon
      aria-hidden
      size={16}
      weight={weight}
      className={cn('shrink-0', className)}
    />
  )
}
