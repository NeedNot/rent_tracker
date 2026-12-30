import { cn } from '../../lib/utils'

const fillDisabled = 'data-disabled:bg-disabled data-disabled:text-disabled'

const block = {
  primary: `press-solid bg-action text-on-color ${fillDisabled}`,
  black: `press-inverse bg-inverse text-inverse ${fillDisabled}`,
  white: `press-quiet bg-page text-primary ${fillDisabled}`,
  outline:
    'press-quiet border-[1.5px] border-strong text-primary data-disabled:border-disabled data-disabled:text-disabled',
}

const inline = {
  // padding cancelled by margin: the press area and ring reach 8px past the label
  text: '-mx-2 min-h-11 w-fit px-2 text-action data-disabled:text-disabled',
  icon: 'size-11 shrink-0 text-primary data-disabled:opacity-40 *:size-6',
}

const sizes = {
  lg: 'min-h-13.5',
  md: 'min-h-12',
}

export type ButtonStyleProps = { className?: string } & (
  | { variant?: keyof typeof block; size?: keyof typeof sizes }
  | { variant: 'text'; size?: never }
  | { variant: 'icon'; size?: never; 'aria-label': string }
)

export function buttonStyles({
  variant = 'primary',
  size = 'lg',
  className,
}: ButtonStyleProps) {
  return cn(
    'flex items-center justify-center text-center type-body-strong wrap-break-word focus-ring aria-busy:pointer-events-none',
    variant === 'text' || variant === 'icon'
      ? cn('press-quiet', inline[variant])
      : cn('w-full min-w-0 px-3 py-2', sizes[size], block[variant]),
    className,
  )
}
