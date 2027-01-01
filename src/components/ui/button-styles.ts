import { cn } from '../../lib/utils'

const fillDisabled = 'data-disabled:bg-disabled data-disabled:text-disabled'

const block = {
  primary: `press-solid bg-action text-on-color ${fillDisabled}`,
  danger: `press-solid bg-danger text-on-color ${fillDisabled}`,
  black: `press-inverse bg-inverse text-inverse ${fillDisabled}`,
  white: `press-quiet bg-page text-primary ${fillDisabled}`,
  secondary:
    'press-quiet border-[1.5px] border-action text-action data-disabled:border-disabled data-disabled:text-disabled',
  outline:
    'press-quiet border-[1.5px] border-strong text-primary data-disabled:border-disabled data-disabled:text-disabled',
  // on black
  'outline-inverse':
    'press-inverse border-[1.5px] border-inverse text-inverse data-disabled:opacity-40',
}

// padding cancelled by margin: the press area and ring reach 8px past the label
const label = '-mx-2 min-h-11 w-fit px-2'

const inline = {
  text: `press-quiet ${label} text-action data-disabled:text-disabled`,
  'text-danger': `press-quiet ${label} text-danger data-disabled:text-disabled`,
  link: `press-quiet ${label} type-body-link text-primary data-disabled:text-disabled`,
  // inside a sentence; the press area is as tall as the other buttons
  'inline-link':
    'press-quiet inline-block text-left type-body-link text-primary [--press-inset:-11px_-8px]',
  // on black
  'link-inverse': `press-inverse ${label} type-body-link text-inverse data-disabled:opacity-40`,
  icon: 'press-quiet size-11 shrink-0 text-primary data-disabled:opacity-40 *:size-6',
  // on black or a color
  'icon-inverse':
    'press-inverse size-11 shrink-0 text-inverse data-disabled:opacity-40 *:size-6',
}

const sizes = {
  lg: 'min-h-13.5',
  md: 'min-h-12',
}

export type ButtonStyleProps = { className?: string } & (
  | { variant?: keyof typeof block; size?: keyof typeof sizes }
  | {
      variant: 'text' | 'text-danger' | 'link' | 'inline-link' | 'link-inverse'
      size?: never
    }
  | { variant: 'icon' | 'icon-inverse'; size?: never; 'aria-label': string }
)

const isInline = (variant: string): variant is keyof typeof inline =>
  variant in inline

export function buttonStyles({
  variant = 'primary',
  size = 'lg',
  className,
}: ButtonStyleProps) {
  return cn(
    'flex items-center justify-center text-center type-body-strong wrap-break-word focus-ring aria-busy:pointer-events-none',
    isInline(variant)
      ? inline[variant]
      : cn('w-full min-w-0 px-3 py-2', sizes[size], block[variant]),
    className,
  )
}
