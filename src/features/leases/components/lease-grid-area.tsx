import { cn } from '../../../lib/utils'

type LeaseGridAreaProps = {
  // without a name it only takes taps, and another area does the same for keyboards and screen readers
  label?: string
  pressed?: boolean
  // the grid reads these when it is pressed
  'data-lease'?: number
  'data-month'?: string
  className: string
}

export default function LeaseGridArea({
  label,
  pressed,
  className,
  ...data
}: LeaseGridAreaProps) {
  if (!label)
    return (
      <div aria-hidden {...data} className={cn('press-quiet', className)} />
    )
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      {...data}
      className={cn('press-quiet focus-ring-inside', className)}
    />
  )
}
