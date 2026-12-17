import usePart, { type PartProps } from './use-part'

const variants = {
  neutral: 'bg-line-subtle text-ink-muted',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
}

type BadgeProps = PartProps & {
  variant?: keyof typeof variants
}

export default function Badge({ variant = 'neutral', ...props }: BadgeProps) {
  return usePart(
    props,
    `inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold [&_svg]:size-3.5 ${variants[variant]}`,
    'span',
  )
}
