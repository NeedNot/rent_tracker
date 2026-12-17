import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

const variants = {
  primary:
    'bg-brand focus-visible:outline-brand text-white focus-visible:outline-offset-2 active:scale-[0.98]',
  danger:
    'bg-danger focus-visible:outline-danger text-white focus-visible:outline-offset-2 active:scale-[0.98]',
  outline:
    'border-line bg-surface focus-visible:outline-brand border active:bg-black/5',
  ghost: 'focus-visible:outline-brand active:bg-black/5',
  dangerGhost: 'text-danger focus-visible:outline-danger active:bg-black/5',
  tint: 'bg-brand/10 text-brand focus-visible:outline-brand focus-visible:outline-offset-2 active:scale-95',
  warning:
    'bg-warning-soft text-warning focus-visible:outline-warning active:brightness-95',
  // section actions in card headers
  text: 'text-brand focus-visible:outline-brand active:bg-black/5',
  link: 'text-brand focus-visible:outline-brand underline underline-offset-2',
  // on the ink hero card
  onInk:
    'bg-brand-on-ink text-ink focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]',
  onInkOutline:
    'border border-white/25 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]',
}

// radius lives here, not in the base, so fab can swap it without a class conflict
const sizes = {
  lg: 'h-14 gap-2 rounded-full px-5 text-lg',
  md: 'h-12 gap-2 rounded-full px-5',
  sm: 'h-11 gap-2 rounded-full px-5',
  xs: 'h-10 gap-1.5 rounded-full px-3 text-sm',
  icon: 'size-10 rounded-full',
  'icon-lg': 'size-11 rounded-full',
  fab: 'h-14 gap-2 rounded-2xl pr-5 pl-4',
  // a button inside a sentence
  inline: 'rounded-sm',
}

type ButtonProps = useRender.ComponentProps<'button'> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
}

export default function Button({
  variant = 'primary',
  size = 'md',
  render,
  ...props
}: ButtonProps) {
  const sizeClassName =
    variant === 'ghost' && size === 'sm'
      ? 'h-11 gap-2 rounded-full px-4'
      : sizes[size]

  return useRender({
    render,
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        type: render ? undefined : 'button',
        className: `inline-flex shrink-0 items-center justify-center font-semibold transition-transform focus-visible:outline-2 disabled:opacity-60 [&_svg:not([class*='size-'])]:size-5 ${variants[variant]} ${sizeClassName}`,
      },
      props,
    ),
  })
}
